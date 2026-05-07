import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EventsService } from '../events/events.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { QueryOrderDto } from './dto/query-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventsService: EventsService,
  ) {}

  /**
   * 订单列表（支持按 status, clientId, date range 筛选，分页）
   */
  async findAll(query: QueryOrderDto) {
    const { page = 1, pageSize = 20, status, clientId, startDate, endDate } =
      query;
    const skip = (page - 1) * pageSize;

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (clientId) {
      where.clientId = clientId;
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const [data, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          client: {
            select: { id: true, name: true, avatar: true, phone: true },
          },
          beautician: {
            select: { id: true, name: true },
          },
          appointment: {
            include: {
              service: {
                select: { id: true, name: true, price: true },
              },
            },
          },
        },
      }),
      this.prisma.order.count({ where }),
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
   * 订单详情（含 order items）
   */
  async findOne(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        client: {
          select: { id: true, name: true, avatar: true, phone: true },
        },
        beautician: {
          select: { id: true, name: true },
        },
        appointment: {
          include: {
            service: true,
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException(`订单 #${id} 不存在`);
    }

    return order;
  }

  /**
   * 创建订单（从预约生成或手动创建）
   */
  async create(dto: CreateOrderDto) {
    let totalAmount = dto.totalAmount;
    let discountAmount = dto.discountAmount || 0;
    let beauticianId = dto.beauticianId;

    // 如果传了 appointmentId，从预约自动填充信息
    if (dto.appointmentId) {
      const appointment = await this.prisma.appointment.findUnique({
        where: { id: dto.appointmentId },
        include: { service: true },
      });

      if (!appointment) {
        throw new NotFoundException(`预约 #${dto.appointmentId} 不存在`);
      }

      if (appointment.status !== 'VERIFIED') {
        throw new BadRequestException('只有已核销的预约才能生成订单');
      }

      totalAmount = appointment.service.price.toNumber();
      beauticianId = appointment.beauticianId;

      // 检查是否已有关联订单
      const existingOrder = await this.prisma.order.findUnique({
        where: { appointmentId: dto.appointmentId },
      });

      if (existingOrder) {
        throw new BadRequestException('该预约已生成订单');
      }
    }

    // 验证优惠券
    if (dto.clientCouponId) {
      const clientCoupon = await this.prisma.clientCoupon.findUnique({
        where: { id: dto.clientCouponId },
        include: { coupon: true },
      });

      if (!clientCoupon) {
        throw new NotFoundException('优惠券不存在');
      }

      if (clientCoupon.usedAt) {
        throw new BadRequestException('优惠券已被使用');
      }

      if (clientCoupon.expiredAt < new Date()) {
        throw new BadRequestException('优惠券已过期');
      }

      // 计算优惠金额
      const coupon = clientCoupon.coupon;
      if (coupon.type === 'PERCENTAGE') {
        discountAmount = (totalAmount * coupon.value.toNumber()) / 100;
        if (coupon.maxDiscount && discountAmount > coupon.maxDiscount.toNumber()) {
          discountAmount = coupon.maxDiscount.toNumber();
        }
      } else if (coupon.type === 'FIXED_AMOUNT') {
        discountAmount = coupon.value.toNumber();
      } else if (coupon.type === 'FULL_REDUCTION') {
        if (totalAmount >= (coupon.minSpend?.toNumber() || 0)) {
          discountAmount = coupon.value.toNumber();
        }
      }

      if (discountAmount > totalAmount) {
        discountAmount = totalAmount;
      }

      // 标记优惠券为已使用
      await this.prisma.clientCoupon.update({
        where: { id: dto.clientCouponId },
        data: { usedAt: new Date() },
      });

      // 增加优惠券使用次数
      await this.prisma.coupon.update({
        where: { id: coupon.id },
        data: { usedCount: { increment: 1 } },
      });
    }

    const finalAmount = totalAmount - discountAmount;

    return this.prisma.order.create({
      data: {
        id: `ord_${Date.now()}`,
        appointmentId: dto.appointmentId || null,
        clientId: dto.clientId,
        beauticianId: beauticianId || null,
        totalAmount,
        discountAmount,
        finalAmount,
        status: 'PENDING',
      },
      include: {
        client: { select: { id: true, name: true } },
        beautician: { select: { id: true, name: true } },
        appointment: {
          include: { service: { select: { id: true, name: true } } },
        },
      },
    });
  }

  /**
   * 标记支付
   */
  async pay(id: string) {
    const order = await this.prisma.order.findUnique({ where: { id } });

    if (!order) {
      throw new NotFoundException(`订单 #${id} 不存在`);
    }

    if (order.status !== 'PENDING') {
      throw new BadRequestException('只有待支付订单才能标记支付');
    }

    const updated = await this.prisma.order.update({
      where: { id },
      data: {
        status: 'PAID',
        paidAt: new Date(),
      },
      include: {
        client: { select: { id: true, name: true } },
        beautician: { select: { id: true, name: true } },
        appointment: {
          include: { service: { select: { id: true, name: true } } },
        },
      },
    });

    // 异步推送订单支付通知
    this.eventsService.emitToRoom(`room:client:${updated.clientId}`, 'order:paid', {
      orderId: updated.id,
      clientId: updated.clientId,
      amount: updated.finalAmount,
      paidAt: updated.paidAt,
    });
    this.eventsService.emitToRoom('room:admin', 'order:paid', {
      orderId: updated.id,
      clientId: updated.clientId,
      amount: updated.finalAmount,
      paidAt: updated.paidAt,
    });

    return updated;
  }

  /**
   * 完成订单
   */
  async complete(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: { appointment: true },
    });

    if (!order) {
      throw new NotFoundException(`订单 #${id} 不存在`);
    }

    if (order.status !== 'PAID') {
      throw new BadRequestException('只有已支付订单才能完成');
    }

    // 更新客户消费统计
    await this.prisma.client.update({
      where: { id: order.clientId },
      data: {
        totalSpent: { increment: order.finalAmount },
        visitCount: { increment: 1 },
        lastVisitAt: new Date(),
      },
    });

    return this.prisma.order.update({
      where: { id },
      data: { status: 'COMPLETED' },
      include: {
        client: { select: { id: true, name: true } },
        beautician: { select: { id: true, name: true } },
        appointment: {
          include: { service: { select: { id: true, name: true } } },
        },
      },
    });
  }

  /**
   * 退款
   */
  async refund(id: string, reason?: string) {
    const order = await this.prisma.order.findUnique({ where: { id } });

    if (!order) {
      throw new NotFoundException(`订单 #${id} 不存在`);
    }

    if (order.status !== 'PAID' && order.status !== 'COMPLETED') {
      throw new BadRequestException('只有已支付或已完成订单才能退款');
    }

    const updated = await this.prisma.order.update({
      where: { id },
      data: { status: 'REFUNDED' },
      include: {
        client: { select: { id: true, name: true } },
        beautician: { select: { id: true, name: true } },
        appointment: {
          include: { service: { select: { id: true, name: true } } },
        },
      },
    });

    // 异步推送订单退款通知
    this.eventsService.emitToRoom(`room:client:${updated.clientId}`, 'order:refunded', {
      orderId: updated.id,
      clientId: updated.clientId,
      refundAmount: updated.finalAmount,
      refundedAt: new Date().toISOString(),
      reason,
    });
    this.eventsService.emitToRoom('room:admin', 'order:refunded', {
      orderId: updated.id,
      clientId: updated.clientId,
      refundAmount: updated.finalAmount,
      refundedAt: new Date().toISOString(),
      reason,
    });

    return updated;
  }

  /**
   * 订单汇总统计（今日/本周/本月金额）
   */
  async getSummary() {
    const now = new Date();

    // 今日
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayEnd = new Date(todayStart);
    todayEnd.setDate(todayEnd.getDate() + 1);

    // 本周
    const weekStart = new Date(todayStart);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);

    // 本月
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    const [todayResult, weekResult, monthResult] = await Promise.all([
      // 今日
      this.prisma.order.aggregate({
        where: {
          createdAt: { gte: todayStart, lt: todayEnd },
          status: { in: ['PAID', 'COMPLETED'] },
        },
        _sum: { finalAmount: true },
        _count: { id: true },
      }),
      // 本周
      this.prisma.order.aggregate({
        where: {
          createdAt: { gte: weekStart, lt: weekEnd },
          status: { in: ['PAID', 'COMPLETED'] },
        },
        _sum: { finalAmount: true },
        _count: { id: true },
      }),
      // 本月
      this.prisma.order.aggregate({
        where: {
          createdAt: { gte: monthStart, lt: monthEnd },
          status: { in: ['PAID', 'COMPLETED'] },
        },
        _sum: { finalAmount: true },
        _count: { id: true },
      }),
    ]);

    return {
      todayAmount: todayResult._sum.finalAmount?.toNumber() || 0,
      todayCount: todayResult._count.id,
      weekAmount: weekResult._sum.finalAmount?.toNumber() || 0,
      weekCount: weekResult._count.id,
      monthAmount: monthResult._sum.finalAmount?.toNumber() || 0,
      monthCount: monthResult._count.id,
    };
  }
}
