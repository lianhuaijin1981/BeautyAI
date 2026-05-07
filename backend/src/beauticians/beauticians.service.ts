import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBeauticianDto } from './dto/create-beautician.dto';
import { UpdateBeauticianDto } from './dto/update-beautician.dto';
import { QueryBeauticianDto } from './dto/query-beautician.dto';
import { CreateScheduleDto, BatchCreateScheduleDto } from './dto/create-schedule.dto';
import { UpdateScheduleDto } from './dto/update-schedule.dto';

@Injectable()
export class BeauticiansService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * 美容师列表（支持按 specialty 筛选、排序）
   */
  async findAll(query: QueryBeauticianDto) {
    const { page = 1, pageSize = 20, specialty, status, keyword } = query;
    const skip = (page - 1) * pageSize;

    const where: any = {};

    if (specialty) {
      where.specialties = { has: specialty };
    }

    if (status) {
      where.status = status;
    }

    if (keyword) {
      where.name = { contains: keyword, mode: 'insensitive' };
    }

    const [data, total] = await Promise.all([
      this.prisma.beautician.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { rating: 'desc' },
      }),
      this.prisma.beautician.count({ where }),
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
   * 美容师详情（含排班、评价统计）
   */
  async findOne(id: string) {
    const beautician = await this.prisma.beautician.findUnique({
      where: { id },
      include: {
        schedules: {
          where: {
            date: {
              gte: new Date(),
            },
          },
          orderBy: { date: 'asc' },
          take: 30,
        },
      },
    });

    if (!beautician) {
      throw new NotFoundException(`美容师 #${id} 不存在`);
    }

    return beautician;
  }

  /**
   * 创建美容师
   */
  async create(dto: CreateBeauticianDto) {
    const existing = await this.prisma.beautician.findUnique({
      where: { userId: dto.userId },
    });
    if (existing) {
      throw new BadRequestException(`用户ID ${dto.userId} 已绑定美容师档案`);
    }

    return this.prisma.beautician.create({
      data: {
        id: `beau_${Date.now()}`,
        ...dto,
        specialties: dto.specialties || [],
        certificates: dto.certificates || [],
        baseSalary: dto.baseSalary ?? 3000,
        commissionRate: dto.commissionRate ?? 0.15,
      },
    });
  }

  /**
   * 更新美容师
   */
  async update(id: string, dto: UpdateBeauticianDto) {
    const beautician = await this.prisma.beautician.findUnique({
      where: { id },
    });
    if (!beautician) {
      throw new NotFoundException(`美容师 #${id} 不存在`);
    }

    return this.prisma.beautician.update({
      where: { id },
      data: dto,
    });
  }

  /**
   * 删除美容师
   */
  async remove(id: string) {
    const beautician = await this.prisma.beautician.findUnique({
      where: { id },
    });
    if (!beautician) {
      throw new NotFoundException(`美容师 #${id} 不存在`);
    }

    // 检查是否有未完成预约
    const pendingAppointments = await this.prisma.appointment.count({
      where: {
        beauticianId: id,
        status: { in: ['PENDING', 'CONFIRMED'] },
      },
    });

    if (pendingAppointments > 0) {
      throw new BadRequestException('该美容师有未完成的预约，无法删除');
    }

    await this.prisma.beautician.delete({ where: { id } });
    return { message: '删除成功' };
  }

  // ========== 排班管理 ==========

  /**
   * 查询排班（date range）
   */
  async getSchedules(
    beauticianId: string,
    startDate?: string,
    endDate?: string,
  ) {
    const beautician = await this.prisma.beautician.findUnique({
      where: { id: beauticianId },
    });
    if (!beautician) {
      throw new NotFoundException(`美容师 #${beauticianId} 不存在`);
    }

    const where: any = { beauticianId };

    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }

    return this.prisma.schedule.findMany({
      where,
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });
  }

  /**
   * 批量设置排班
   */
  async batchCreateSchedules(
    beauticianId: string,
    dto: BatchCreateScheduleDto,
  ) {
    const beautician = await this.prisma.beautician.findUnique({
      where: { id: beauticianId },
    });
    if (!beautician) {
      throw new NotFoundException(`美容师 #${beauticianId} 不存在`);
    }

    const data = dto.schedules.map((s: CreateScheduleDto) => ({
      id: `sch_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      beauticianId,
      date: new Date(s.date),
      startTime: s.startTime,
      endTime: s.endTime,
      isAvailable: s.isAvailable ?? true,
      isRest: s.isRest ?? false,
    }));

    // 使用 createMany 批量插入
    await this.prisma.schedule.createMany({
      data,
      skipDuplicates: true,
    });

    return { message: `成功创建 ${data.length} 条排班记录`, count: data.length };
  }

  /**
   * 修改排班
   */
  async updateSchedule(
    beauticianId: string,
    scheduleId: string,
    dto: UpdateScheduleDto,
  ) {
    const schedule = await this.prisma.schedule.findFirst({
      where: { id: scheduleId, beauticianId },
    });
    if (!schedule) {
      throw new NotFoundException(`排班 #${scheduleId} 不存在`);
    }

    return this.prisma.schedule.update({
      where: { id: scheduleId },
      data: {
        ...dto,
        date: dto.date ? new Date(dto.date) : undefined,
      },
    });
  }

  // ========== 评价管理 ==========

  /**
   * 客户评价
   */
  async getReviews(beauticianId: string, query: QueryBeauticianDto) {
    const beautician = await this.prisma.beautician.findUnique({
      where: { id: beauticianId },
    });
    if (!beautician) {
      throw new NotFoundException(`美容师 #${beauticianId} 不存在`);
    }

    const { page = 1, pageSize = 20 } = query;
    const skip = (page - 1) * pageSize;

    // 假设有 Review 模型关联，如果没有则返回空数组
    // 这里使用 appointment 中的反馈作为评价
    const [data, total] = await Promise.all([
      this.prisma.appointment.findMany({
        where: {
          beauticianId,
          status: 'VERIFIED',
          notes: { not: null },
        },
        skip,
        take: pageSize,
        orderBy: { updatedAt: 'desc' },
        include: {
          client: {
            select: {
              id: true,
              name: true,
              avatar: true,
            },
          },
          service: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
      this.prisma.appointment.count({
        where: {
          beauticianId,
          status: 'VERIFIED',
          notes: { not: null },
        },
      }),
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
}
