import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateActivityDto } from './dto/create-activity.dto';
import { UpdateActivityDto } from './dto/update-activity.dto';
import { QueryActivityDto } from './dto/query-activity.dto';

@Injectable()
export class ActivitiesService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * 活动列表（支持筛选 isActive, date range）
   */
  async findAll(query: QueryActivityDto) {
    const { page = 1, pageSize = 20, isActive, type, startDate, endDate } = query;
    const skip = (page - 1) * pageSize;

    const where: any = {};

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    if (type) {
      where.type = type;
    }

    if (startDate || endDate) {
      where.AND = [];
      if (startDate) {
        where.AND.push({ startDate: { gte: new Date(startDate) } });
      }
      if (endDate) {
        where.AND.push({ endDate: { lte: new Date(endDate) } });
      }
    }

    const [data, total] = await Promise.all([
      this.prisma.activity.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.activity.count({ where }),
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
   * 活动详情
   */
  async findOne(id: string) {
    const activity = await this.prisma.activity.findUnique({
      where: { id },
    });

    if (!activity) {
      throw new NotFoundException(`活动 #${id} 不存在`);
    }

    return activity;
  }

  /**
   * 创建活动
   */
  async create(dto: CreateActivityDto) {
    // 验证结束日期晚于开始日期
    if (new Date(dto.endDate) <= new Date(dto.startDate)) {
      throw new BadRequestException('结束日期必须晚于开始日期');
    }

    return this.prisma.activity.create({
      data: {
        id: `act_${Date.now()}`,
        ...dto,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
      },
    });
  }

  /**
   * 更新活动
   */
  async update(id: string, dto: UpdateActivityDto) {
    const activity = await this.prisma.activity.findUnique({ where: { id } });
    if (!activity) {
      throw new NotFoundException(`活动 #${id} 不存在`);
    }

    // 如果同时传了开始和结束日期，验证
    if (dto.startDate && dto.endDate) {
      if (new Date(dto.endDate) <= new Date(dto.startDate)) {
        throw new BadRequestException('结束日期必须晚于开始日期');
      }
    }

    return this.prisma.activity.update({
      where: { id },
      data: {
        ...dto,
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        endDate: dto.endDate ? new Date(dto.endDate) : undefined,
      },
    });
  }

  /**
   * 删除活动（软删除，设为 isActive=false）
   */
  async remove(id: string) {
    const activity = await this.prisma.activity.findUnique({ where: { id } });
    if (!activity) {
      throw new NotFoundException(`活动 #${id} 不存在`);
    }

    return this.prisma.activity.update({
      where: { id },
      data: { isActive: false },
    });
  }
}
