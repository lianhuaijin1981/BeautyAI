import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { QueryServiceDto } from './dto/query-service.dto';

@Injectable()
export class ServicesService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * 项目列表（支持按 category 筛选）
   */
  async findAll(query: QueryServiceDto) {
    const { page = 1, pageSize = 20, category, keyword, isActive } = query;
    const skip = (page - 1) * pageSize;

    const where: any = {};

    if (category) {
      where.category = category;
    }

    if (keyword) {
      where.name = { contains: keyword, mode: 'insensitive' };
    }

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    const [data, total] = await Promise.all([
      this.prisma.service.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      }),
      this.prisma.service.count({ where }),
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
   * 项目详情
   */
  async findOne(id: string) {
    const service = await this.prisma.service.findUnique({
      where: { id },
    });

    if (!service) {
      throw new NotFoundException(`服务项目 #${id} 不存在`);
    }

    return service;
  }

  /**
   * 创建项目
   */
  async create(dto: CreateServiceDto) {
    return this.prisma.service.create({
      data: {
        id: `svc_${Date.now()}`,
        ...dto,
      },
    });
  }

  /**
   * 更新项目
   */
  async update(id: string, dto: UpdateServiceDto) {
    const service = await this.prisma.service.findUnique({
      where: { id },
    });
    if (!service) {
      throw new NotFoundException(`服务项目 #${id} 不存在`);
    }

    return this.prisma.service.update({
      where: { id },
      data: dto,
    });
  }

  /**
   * 删除项目（软删除，设为 isActive=false）
   */
  async remove(id: string) {
    const service = await this.prisma.service.findUnique({
      where: { id },
    });
    if (!service) {
      throw new NotFoundException(`服务项目 #${id} 不存在`);
    }

    // 检查是否有未完成的预约引用此服务
    const pendingAppointments = await this.prisma.appointment.count({
      where: {
        serviceId: id,
        status: { in: ['PENDING', 'CONFIRMED'] },
      },
    });

    if (pendingAppointments > 0) {
      throw new BadRequestException('该项目有未完成的预约，无法删除');
    }

    return this.prisma.service.update({
      where: { id },
      data: { isActive: false },
    });
  }

  /**
   * 获取所有分类
   */
  async getCategories() {
    const result = await this.prisma.service.groupBy({
      by: ['category'],
      where: { isActive: true },
      _count: {
        category: true,
      },
    });

    return result.map((item) => ({
      category: item.category,
      count: item._count.category,
    }));
  }
}
