import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { EventsService } from '../../events/events.service';
import { Attendance, AttendanceStatus, Prisma } from '@prisma/client';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { UpdateAttendanceDto } from './dto/update-attendance.dto';
import { QueryAttendanceDto, AttendanceSummaryQueryDto, BatchAttendanceDto } from './dto/query-attendance.dto';
import { AttendanceListResponseDto, AttendanceSummaryResponseDto } from './dto/attendance.response.dto';

@Injectable()
export class AttendanceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventsService: EventsService,
  ) {}

  /**
   * 查询考勤记录列表
   */
  async findAll(query: QueryAttendanceDto): Promise<AttendanceListResponseDto> {
    const { beauticianId, startDate, endDate, status, page = 1, pageSize = 20 } = query;
    const where: Prisma.AttendanceWhereInput = {};

    if (beauticianId) {
      where.beauticianId = beauticianId;
    }
    if (status) {
      where.status = status;
    }
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }

    const [list, total] = await Promise.all([
      this.prisma.attendance.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { date: 'desc' },
      }),
      this.prisma.attendance.count({ where }),
    ]);

    return { list, total, page, pageSize };
  }

  /**
   * 查询单个考勤记录
   */
  async findOne(id: string): Promise<Attendance> {
    const record = await this.prisma.attendance.findUnique({ where: { id } });
    if (!record) {
      throw new NotFoundException(`考勤记录不存在: ${id}`);
    }
    return record;
  }

  /**
   * 创建考勤记录
   */
  async create(dto: CreateAttendanceDto): Promise<Attendance> {
    const data: Prisma.AttendanceCreateInput = {
      id: crypto.randomUUID(),
      beautician: { connect: { id: dto.beauticianId } },
      date: new Date(dto.date),
      checkIn: dto.checkIn ? new Date(dto.checkIn) : undefined,
      checkInLocation: dto.checkInLocation as any,
      checkOut: dto.checkOut ? new Date(dto.checkOut) : undefined,
      checkOutLocation: dto.checkOutLocation as any,
      status: dto.status || AttendanceStatus.NORMAL,
      workHours: dto.workHours ? new Prisma.Decimal(dto.workHours) : undefined,
      exceptionRequests: [],
    };

    return this.prisma.attendance.create({ data });
  }

  /**
   * 更新考勤记录
   */
  async update(id: string, dto: UpdateAttendanceDto): Promise<Attendance> {
    await this.findOne(id);

    const data: Prisma.AttendanceUpdateInput = {};
    if (dto.checkIn !== undefined) data.checkIn = dto.checkIn ? new Date(dto.checkIn) : null;
    if (dto.checkInLocation) data.checkInLocation = dto.checkInLocation as any;
    if (dto.checkOut !== undefined) data.checkOut = dto.checkOut ? new Date(dto.checkOut) : null;
    if (dto.checkOutLocation) data.checkOutLocation = dto.checkOutLocation as any;
    if (dto.status) data.status = dto.status;
    if (dto.workHours !== undefined) data.workHours = new Prisma.Decimal(dto.workHours);

    return this.prisma.attendance.update({ where: { id }, data });
  }

  /**
   * 上班打卡
   * 检查是否迟到（对比系统设置中的上班时间）
   */
  async checkIn(beauticianId: string, location?: any): Promise<Attendance> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 获取上班时间设置
    const workStartSetting = await this.prisma.systemSetting.findUnique({
      where: { key: 'work_start_time' },
    });
    const workStartTime = workStartSetting?.value as string || '09:00';

    // 检查今天是否已有打卡记录
    let attendance = await this.prisma.attendance.findFirst({
      where: { beauticianId, date: today },
    });

    const now = new Date();
    const [startHour, startMinute] = workStartTime.split(':').map(Number);
    const scheduledStart = new Date(today);
    scheduledStart.setHours(startHour, startMinute, 0, 0);

    // 判断是否迟到（超过15分钟算迟到）
    const isLate = now.getTime() - scheduledStart.getTime() > 15 * 60 * 1000;

    if (attendance) {
      attendance = await this.prisma.attendance.update({
        where: { id: attendance.id },
        data: {
          checkIn: now,
          checkInLocation: location as any,
          status: isLate ? AttendanceStatus.LATE : AttendanceStatus.NORMAL,
        },
      });
    } else {
      attendance = await this.prisma.attendance.create({
        data: {
          id: crypto.randomUUID(),
          beautician: { connect: { id: beauticianId } },
          date: today,
          checkIn: now,
          checkInLocation: location as any,
          status: isLate ? AttendanceStatus.LATE : AttendanceStatus.NORMAL,
          exceptionRequests: [],
        },
      });
    }

    // 异步推送打卡通知
    this.eventsService.notifyClockIn(attendance).catch(() => {});

    return attendance;
  }

  /**
   * 下班打卡
   * 计算工时
   */
  async checkOut(beauticianId: string, location?: any): Promise<Attendance> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendance = await this.prisma.attendance.findFirst({
      where: { beauticianId, date: today },
    });

    if (!attendance || !attendance.checkIn) {
      throw new BadRequestException('今日尚未上班打卡，无法下班打卡');
    }

    const now = new Date();
    const workHoursMs = now.getTime() - attendance.checkIn.getTime();
    const workHours = Number((workHoursMs / (1000 * 60 * 60)).toFixed(2));

    // 获取下班时间设置
    const workEndSetting = await this.prisma.systemSetting.findUnique({
      where: { key: 'work_end_time' },
    });
    const workEndTime = workEndSetting?.value as string || '18:00';
    const [endHour, endMinute] = workEndTime.split(':').map(Number);
    const scheduledEnd = new Date(today);
    scheduledEnd.setHours(endHour, endMinute, 0, 0);

    // 判断是否早退
    const isEarlyLeave = now.getTime() < scheduledEnd.getTime() - 15 * 60 * 1000;
    let status = attendance.status;
    if (isEarlyLeave && status === AttendanceStatus.NORMAL) {
      status = AttendanceStatus.EARLY_LEAVE;
    }

    return this.prisma.attendance.update({
      where: { id: attendance.id },
      data: {
        checkOut: now,
        checkOutLocation: location as any,
        workHours: new Prisma.Decimal(workHours),
        status,
      },
    });
  }

  /**
   * 考勤统计汇总
   */
  async getSummary(beauticianId: string, query: AttendanceSummaryQueryDto): Promise<AttendanceSummaryResponseDto> {
    const { startDate, endDate } = query;
    const where: Prisma.AttendanceWhereInput = { beauticianId };

    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }

    const records = await this.prisma.attendance.findMany({ where });

    const totalDays = records.length;
    const normalDays = records.filter(r => r.status === AttendanceStatus.NORMAL).length;
    const lateDays = records.filter(r => r.status === AttendanceStatus.LATE).length;
    const earlyLeaveDays = records.filter(r => r.status === AttendanceStatus.EARLY_LEAVE).length;
    const absentDays = records.filter(r => r.status === AttendanceStatus.ABSENT).length;
    const leaveDays = records.filter(r => r.status === AttendanceStatus.LEAVE).length;
    const overtimeDays = records.filter(r => r.status === AttendanceStatus.OVERTIME).length;
    const totalWorkHours = records.reduce((sum, r) => sum + Number(r.workHours || 0), 0);

    return {
      totalDays,
      normalDays,
      lateDays,
      earlyLeaveDays,
      absentDays,
      leaveDays,
      overtimeDays,
      totalWorkHours: Number(totalWorkHours.toFixed(2)),
      avgWorkHours: totalDays > 0 ? Number((totalWorkHours / totalDays).toFixed(2)) : 0,
    };
  }

  /**
   * 提交异常申请（请假/补卡/加班）
   */
  async submitExceptionRequest(
    attendanceId: string,
    request: { type: string; reason: string; startTime: string; endTime: string },
  ): Promise<Attendance> {
    const attendance = await this.findOne(attendanceId);

    const exceptionRequest = {
      id: crypto.randomUUID(),
      type: request.type,
      reason: request.reason,
      startTime: request.startTime,
      endTime: request.endTime,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };

    const updatedRequests = [...(attendance.exceptionRequests as any[]), exceptionRequest];

    return this.prisma.attendance.update({
      where: { id: attendanceId },
      data: { exceptionRequests: updatedRequests as any },
    });
  }

  /**
   * 审批异常申请
   */
  async approveExceptionRequest(
    attendanceId: string,
    requestId: string,
    approved: boolean,
    approverId?: string,
    remark?: string,
  ): Promise<Attendance> {
    const attendance = await this.findOne(attendanceId);
    const requests = (attendance.exceptionRequests as any[]) || [];

    const updatedRequests = requests.map((req) => {
      if (req.id === requestId) {
        return {
          ...req,
          status: approved ? 'APPROVED' : 'REJECTED',
          approverId,
          remark,
          approvedAt: new Date().toISOString(),
        };
      }
      return req;
    });

    // 如果批准请假，更新考勤状态
    const request = requests.find((r) => r.id === requestId);
    let status = attendance.status;
    if (approved && request) {
      if (request.type === 'LEAVE') status = AttendanceStatus.LEAVE;
      else if (request.type === 'OVERTIME') status = AttendanceStatus.OVERTIME;
      else if (request.type === 'MAKEUP') status = AttendanceStatus.NORMAL;
    }

    return this.prisma.attendance.update({
      where: { id: attendanceId },
      data: {
        exceptionRequests: updatedRequests as any,
        status,
      },
    });
  }

  /**
   * 批量生成考勤记录
   */
  async batchCreate(dto: BatchAttendanceDto): Promise<{ count: number }> {
    const { beauticianIds, startDate, endDate } = dto;

    // 如果没有指定美容师ID，则获取所有美容师
    const ids = beauticianIds && beauticianIds.length > 0
      ? beauticianIds
      : (await this.prisma.user.findMany({ where: { role: 'BEAUTICIAN' } })).map(u => u.id);

    const start = startDate ? new Date(startDate) : new Date();
    const end = endDate ? new Date(endDate) : new Date();
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    let count = 0;
    const batchData: Prisma.AttendanceCreateManyInput[] = [];

    for (const beauticianId of ids) {
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        // 跳过周末（可配置）
        const dayOfWeek = d.getDay();
        const skipWeekend = true; // 可从设置读取
        if (skipWeekend && (dayOfWeek === 0 || dayOfWeek === 6)) continue;

        const dateStr = d.toISOString().split('T')[0];
        const existing = await this.prisma.attendance.findFirst({
          where: { beauticianId, date: new Date(dateStr) },
        });
        if (existing) continue;

        batchData.push({
          id: crypto.randomUUID(),
          beauticianId,
          date: new Date(dateStr),
          status: AttendanceStatus.NORMAL,
          exceptionRequests: [],
        });
        count++;
      }
    }

    if (batchData.length > 0) {
      await this.prisma.attendance.createMany({ data: batchData });
    }

    return { count };
  }
}
