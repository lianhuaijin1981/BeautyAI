import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { QueryCustomerDto } from './dto/query-customer.dto';

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * 获取客户列表（支持搜索、标签筛选、分页）
   */
  async findAll(query: QueryCustomerDto) {
    const { page = 1, pageSize = 20, keyword, tags, skinType, memberLevel } = query;
    const skip = (page - 1) * pageSize;

    const where: any = {};

    if (keyword) {
      where.name = { contains: keyword, mode: 'insensitive' };
    }

    if (tags && tags.length > 0) {
      where.tags = { hasEvery: tags };
    }

    if (skinType) {
      where.skinType = skinType;
    }

    if (memberLevel !== undefined) {
      where.memberLevel = memberLevel;
    }

    const [data, total] = await Promise.all([
      this.prisma.client.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.client.count({ where }),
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
   * 获取客户详情（含关联的预约、订单）
   */
  async findOne(id: string) {
    const customer = await this.prisma.client.findUnique({
      where: { id },
      include: {
        appointments: {
          orderBy: { createdAt: 'desc' },
          take: 20,
          include: {
            service: true,
            beautician: true,
          },
        },
        orders: {
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
      },
    });

    if (!customer) {
      throw new NotFoundException(`客户 #${id} 不存在`);
    }

    return customer;
  }

  /**
   * 创建客户
   */
  async create(dto: CreateCustomerDto) {
    // 检查 userId 是否已存在
    const existing = await this.prisma.client.findUnique({
      where: { userId: dto.userId },
    });
    if (existing) {
      throw new BadRequestException(`用户ID ${dto.userId} 已绑定客户档案`);
    }

    return this.prisma.client.create({
      data: {
        id: `cust_${Date.now()}`,
        ...dto,
        totalSpent: 0,
        visitCount: 0,
      },
    });
  }

  /**
   * 更新客户
   */
  async update(id: string, dto: UpdateCustomerDto) {
    const customer = await this.prisma.client.findUnique({ where: { id } });
    if (!customer) {
      throw new NotFoundException(`客户 #${id} 不存在`);
    }

    return this.prisma.client.update({
      where: { id },
      data: dto,
    });
  }

  /**
   * 删除客户
   */
  async remove(id: string) {
    const customer = await this.prisma.client.findUnique({ where: { id } });
    if (!customer) {
      throw new NotFoundException(`客户 #${id} 不存在`);
    }

    // 检查是否有未完成预约或订单
    const pendingAppointments = await this.prisma.appointment.count({
      where: {
        clientId: id,
        status: { in: ['PENDING', 'CONFIRMED'] },
      },
    });

    if (pendingAppointments > 0) {
      throw new BadRequestException('该客户有未完成的预约，无法删除');
    }

    await this.prisma.client.delete({ where: { id } });
    return { message: '删除成功' };
  }

  /**
   * 获取客户预约历史
   */
  async getAppointments(id: string, query: QueryCustomerDto) {
    const customer = await this.prisma.client.findUnique({ where: { id } });
    if (!customer) {
      throw new NotFoundException(`客户 #${id} 不存在`);
    }

    const { page = 1, pageSize = 20 } = query;
    const skip = (page - 1) * pageSize;

    const [data, total] = await Promise.all([
      this.prisma.appointment.findMany({
        where: { clientId: id },
        skip,
        take: pageSize,
        orderBy: { date: 'desc' },
        include: {
          service: true,
          beautician: true,
        },
      }),
      this.prisma.appointment.count({ where: { clientId: id } }),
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
   * 获取客户消费记录
   */
  async getOrders(id: string, query: QueryCustomerDto) {
    const customer = await this.prisma.client.findUnique({ where: { id } });
    if (!customer) {
      throw new NotFoundException(`客户 #${id} 不存在`);
    }

    const { page = 1, pageSize = 20 } = query;
    const skip = (page - 1) * pageSize;

    const [data, total] = await Promise.all([
      this.prisma.order.findMany({
        where: { clientId: id },
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          appointment: {
            include: {
              service: true,
            },
          },
        },
      }),
      this.prisma.order.count({ where: { clientId: id } }),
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
   * 更新客户标签
   */
  async updateTags(id: string, tags: string[]) {
    const customer = await this.prisma.client.findUnique({ where: { id } });
    if (!customer) {
      throw new NotFoundException(`客户 #${id} 不存在`);
    }

    return this.prisma.client.update({
      where: { id },
      data: { tags },
    });
  }
}
