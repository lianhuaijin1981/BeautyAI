import {
  BadRequestException,
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EventsService } from '../events/events.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { QueryAppointmentDto } from './dto/query-appointment.dto';

@Injectable()
export class AppointmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventsService: EventsService,
  ) {}

  /**
   * 生成6位随机数字核销码
   */
  private generateVerifyCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  /**
   * 预约列表（支持按 status, clientId, beauticianId, date range 筛选，分页）
   */
  async findAll(query: QueryAppointmentDto) {
    const {
      page = 1,
      pageSize = 20,
      status,
      clientId,
      beauticianId,
      startDate,
      endDate,
    } = query;
    const skip = (page - 1) * pageSize;

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (clientId) {
      where.clientId = clientId;
    }

    if (beauticianId) {
      where.beauticianId = beauticianId;
    }

    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }

    const [data, total] = await Promise.all([
      this.prisma.appointment.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: [{ date: 'desc' }, { startTime: 'asc' }],
        include: {
          client: {
            select: { id: true, name: true, avatar: true, phone: true },
          },
          beautician: {
            select: { id: true, name: true, avatar: true },
          },
          service: {
            select: { id: true, name: true, price: true, duration: true },
          },
        },
      }),
      this.prisma.appointment.count({ where }),
    ]);

    return {
      data,
      meta: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  /**
   * 预约详情
   */
  async findOne(id: string) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
      include: {
        client: {
          select: { id: true, name: true, avatar: true, phone: true },
        },
        beautician: {
          select: { id: true, name: true, avatar: true },
        },
        service: {
          select: { id: true, name: true, price: true, duration: true },
        },
        order: true,
      },
    });

    if (!appointment) {
      throw new NotFoundException(`预约 #${id} 不存在`);
    }

    return appointment;
  }

  /**
   * 检查时间冲突
   */
  private async checkTimeConflict(
    beauticianId: string,
    date: string,
    startTime: string,
    endTime: string,
    excludeId?: string,
  ): Promise<boolean> {
    const where: any = {
      beauticianId,
      date: new Date(date),
      status: { notIn: ['CANCELLED', 'EXPIRED'] },
      OR: [
        {
          // 新预约开始时间在已有预约范围内
          startTime: { lte: startTime },
          endTime: { gt: startTime },
        },
        {
          // 新预约结束时间在已有预约范围内
          startTime: { lt: endTime },
          endTime: { gte: endTime },
        },
        {
          // 新预约完全包含已有预约
          startTime: { gte: startTime },
          endTime: { lte: endTime },
        },
      ],
    };

    if (excludeId) {
      where.id = { not: excludeId };
    }

    const conflicting = await this.prisma.appointment.findFirst({ where });
    return !!conflicting;
  }

  /**
   * 计算结束时间
   */
  private calculateEndTime(startTime: string, durationMinutes: number): string {
    const [hours, minutes] = startTime.split(':').map(Number);
    const totalMinutes = hours * 60 + minutes + durationMinutes;
    const endHours = Math.floor(totalMinutes / 60);
    const endMinutes = totalMinutes % 60;
    return `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
  }

  /**
   * 创建预约（检查时间冲突 → 生成 verifyCode → 创建记录）
   */
  async create(dto: CreateAppointmentDto) {
    // 验证客户、美容师、服务是否存在
    const [client, beautician, service] = await Promise.all([
      this.prisma.client.findUnique({ where: { id: dto.clientId } }),
      this.prisma.beautician.findUnique({ where: { id: dto.beauticianId } }),
      this.prisma.service.findUnique({ where: { id: dto.serviceId } }),
    ]);

    if (!client) throw new NotFoundException(`客户 #${dto.clientId} 不存在`);
    if (!beautician)
      throw new NotFoundException(`美容师 #${dto.beauticianId} 不存在`);
    if (!service) throw new NotFoundException(`服务项目 #${dto.serviceId} 不存在`);

    if (!service.isActive) {
      throw new BadRequestException('该服务项目已下架');
    }

    // 计算结束时间
    const endTime = this.calculateEndTime(startTime, service.duration);

    // 检查时间冲突
    const hasConflict = await this.checkTimeConflict(
      dto.beauticianId,
      dto.date,
      dto.startTime,
      endTime,
    );

    if (hasConflict) {
      throw new BadRequestException('该时段已被预约，请选择其他时间');
    }

    // 生成核销码
    const verifyCode = this.generateVerifyCode();

    const appointment = await this.prisma.appointment.create({
      data: {
        id: `apt_${Date.now()}`,
        clientId: dto.clientId,
        beauticianId: dto.beauticianId,
        serviceId: dto.serviceId,
        date: new Date(dto.date),
        startTime: dto.startTime,
        endTime,
        status: 'PENDING',
        notes: dto.notes,
        verifyCode,
      },
      include: {
        client: {
          select: { id: true, name: true, avatar: true },
        },
        beautician: {
          select: { id: true, name: true, avatar: true },
        },
        service: {
          select: { id: true, name: true, price: true, duration: true },
        },
      },
    });

    // 异步推送新预约通知（不阻塞主逻辑）
    this.eventsService.notifyNewAppointment(appointment).catch(() => {});

    return appointment;
  }

  /**
   * 美容师确认预约
   */
  async confirm(id: string) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
    });

    if (!appointment) {
      throw new NotFoundException(`预约 #${id} 不存在`);
    }

    if (appointment.status !== 'PENDING') {
      throw new BadRequestException('只能确认待处理的预约');
    }

    const updated = await this.prisma.appointment.update({
      where: { id },
      data: { status: 'CONFIRMED' },
      include: {
        client: { select: { id: true, name: true } },
        beautician: { select: { id: true, name: true } },
        service: { select: { id: true, name: true } },
      },
    });

    // 异步推送预约确认通知
    this.eventsService.notifyAppointmentConfirmed(updated).catch(() => {});

    return updated;
  }

  /**
   * 取消预约（需验证提前时间，记录原因）
   */
  async cancel(id: string, reason: string) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
    });

    if (!appointment) {
      throw new NotFoundException(`预约 #${id} 不存在`);
    }

    if (appointment.status === 'CANCELLED') {
      throw new BadRequestException('预约已取消');
    }

    if (appointment.status === 'VERIFIED') {
      throw new BadRequestException('已核销的预约无法取消');
    }

    // 验证取消时间（至少提前2小时）
    const appointmentDate = new Date(appointment.date);
    const [hours, minutes] = appointment.startTime.split(':').map(Number);
    appointmentDate.setHours(hours, minutes, 0, 0);

    const now = new Date();
    const hoursUntilAppointment =
      (appointmentDate.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (hoursUntilAppointment < 2) {
      throw new ForbiddenException('预约开始前2小时内无法取消');
    }

    const updated = await this.prisma.appointment.update({
      where: { id },
      data: {
        status: 'CANCELLED',
        cancelledReason: reason,
      },
      include: {
        client: { select: { id: true, name: true } },
        beautician: { select: { id: true, name: true } },
        service: { select: { id: true, name: true } },
      },
    });

    // 异步推送预约取消通知
    this.eventsService.notifyAppointmentCancelled(updated).catch(() => {});

    return updated;
  }

  /**
   * 到店核销（输入 verifyCode 验证）
   */
  async verify(id: string, code: string) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
    });

    if (!appointment) {
      throw new NotFoundException(`预约 #${id} 不存在`);
    }

    if (appointment.status !== 'CONFIRMED') {
      throw new BadRequestException('只有已确认的预约才能核销');
    }

    if (appointment.verifyCode !== code) {
      throw new BadRequestException('核销码错误');
    }

    const updated = await this.prisma.appointment.update({
      where: { id },
      data: {
        status: 'VERIFIED',
        verifiedAt: new Date(),
      },
      include: {
        client: { select: { id: true, name: true } },
        beautician: { select: { id: true, name: true } },
        service: { select: { id: true, name: true } },
      },
    });

    // 异步推送预约核销通知
    this.eventsService.notifyAppointmentVerified(updated).catch(() => {});

    return updated;
  }

  /**
   * 查询可预约时段
   */
  async getAvailableSlots(beauticianId: string, date: string) {
    // 验证美容师
    const beautician = await this.prisma.beautician.findUnique({
      where: { id: beauticianId },
    });
    if (!beautician) {
      throw new NotFoundException(`美容师 #${beauticianId} 不存在`);
    }

    const targetDate = new Date(date);

    // 获取美容师排班
    const schedules = await this.prisma.schedule.findMany({
      where: {
        beauticianId,
        date: targetDate,
        isRest: false,
      },
      orderBy: { startTime: 'asc' },
    });

    if (schedules.length === 0) {
      return { slots: [], message: '该日期没有排班' };
    }

    // 获取该日期已有的预约
    const existingAppointments = await this.prisma.appointment.findMany({
      where: {
        beauticianId,
        date: targetDate,
        status: { notIn: ['CANCELLED', 'EXPIRED'] },
      },
    });

    // 生成30分钟间隔的时段
    const slots: { startTime: string; endTime: string; isAvailable: boolean }[] =
      [];

    for (const schedule of schedules) {
      if (!schedule.isAvailable || schedule.isRest) continue;

      let currentTime = schedule.startTime;
      while (currentTime < schedule.endTime) {
        const [h, m] = currentTime.split(':').map(Number);
        const nextTotal = h * 60 + m + 30;
        const nextH = Math.floor(nextTotal / 60);
        const nextM = nextTotal % 60;
        const nextTime = `${nextH.toString().padStart(2, '0')}:${nextM.toString().padStart(2, '0')}`;

        if (nextTime > schedule.endTime) break;

        // 检查是否与已有预约冲突
        const isConflict = existingAppointments.some((apt) => {
          return currentTime < apt.endTime && nextTime > apt.startTime;
        });

        slots.push({
          startTime: currentTime,
          endTime: nextTime,
          isAvailable: !isConflict,
        });

        currentTime = nextTime;
      }
    }

    return { slots, schedule: schedules[0] };
  }

  /**
   * 修改预约（提前24小时限制）
   */
  async update(id: string, dto: UpdateAppointmentDto) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
      include: { service: true },
    });

    if (!appointment) {
      throw new NotFoundException(`预约 #${id} 不存在`);
    }

    if (appointment.status === 'CANCELLED' || appointment.status === 'VERIFIED') {
      throw new BadRequestException('已取消或已核销的预约无法修改');
    }

    // 验证提前24小时限制
    const appointmentDate = new Date(appointment.date);
    const [h, m] = appointment.startTime.split(':').map(Number);
    appointmentDate.setHours(h, m, 0, 0);

    const now = new Date();
    const hoursUntil =
      (appointmentDate.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (hoursUntil < 24) {
      throw new ForbiddenException('预约开始前24小时内无法修改');
    }

    // 如果修改了时间或美容师，检查冲突
    const date = dto.date || appointment.date.toISOString().split('T')[0];
    const startTime = dto.startTime || appointment.startTime;
    const beauticianId = dto.beauticianId || appointment.beauticianId;

    let endTime = appointment.endTime;
    if (dto.startTime || dto.serviceId) {
      const service = dto.serviceId
        ? await this.prisma.service.findUnique({ where: { id: dto.serviceId } })
        : appointment.service;
      if (!service) throw new NotFoundException('服务项目不存在');
      endTime = this.calculateEndTime(startTime, service.duration);
    }

    if (dto.date || dto.startTime || dto.beauticianId) {
      const hasConflict = await this.checkTimeConflict(
        beauticianId,
        date,
        startTime,
        endTime,
        id,
      );

      if (hasConflict) {
        throw new BadRequestException('该时段已被预约，请选择其他时间');
      }
    }

    return this.prisma.appointment.update({
      where: { id },
      data: {
        ...dto,
        date: dto.date ? new Date(dto.date) : undefined,
        endTime: endTime !== appointment.endTime ? endTime : undefined,
      },
      include: {
        client: { select: { id: true, name: true } },
        beautician: { select: { id: true, name: true } },
        service: { select: { id: true, name: true } },
      },
    });
  }
}
