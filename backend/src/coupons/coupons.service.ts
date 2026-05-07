import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';
import { QueryCouponDto } from './dto/query-coupon.dto';

@Injectable()
export class CouponsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * 优惠券列表（支持按 isActive 筛选）
   */
  async findAll(query: QueryCouponDto) {
    const { page = 1, pageSize = 20, isActive, type } = query;
    const skip = (page - 1) * pageSize;

    const where: any = {};

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    if (type) {
      where.type = type;
    }

    const [data, total] = await Promise.all([
      this.prisma.coupon.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.coupon.count({ where }),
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
   * 优惠券详情
   */
  async findOne(id: string) {
    const coupon = await this.prisma.coupon.findUnique({
      where: { id },
    });

    if (!coupon) {
      throw new NotFoundException(`优惠券 #${id} 不存在`);
    }

    return coupon;
  }

  /**
   * 创建优惠券
   */
  async create(dto: CreateCouponDto) {
    // 验证结束日期晚于开始日期
    if (new Date(dto.endDate) <= new Date(dto.startDate)) {
      throw new BadRequestException('结束日期必须晚于开始日期');
    }

    return this.prisma.coupon.create({
      data: {
        id: `coup_${Date.now()}`,
        ...dto,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
      },
    });
  }

  /**
   * 更新优惠券
   */
  async update(id: string, dto: UpdateCouponDto) {
    const coupon = await this.prisma.coupon.findUnique({ where: { id } });
    if (!coupon) {
      throw new NotFoundException(`优惠券 #${id} 不存在`);
    }

    // 如果修改了usedCount，检查是否超出totalCount
    if (dto.totalCount && dto.totalCount < coupon.usedCount) {
      throw new BadRequestException('发放总量不能小于已使用数量');
    }

    return this.prisma.coupon.update({
      where: { id },
      data: {
        ...dto,
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        endDate: dto.endDate ? new Date(dto.endDate) : undefined,
      },
    });
  }

  /**
   * 删除优惠券
   */
  async remove(id: string) {
    const coupon = await this.prisma.coupon.findUnique({ where: { id } });
    if (!coupon) {
      throw new NotFoundException(`优惠券 #${id} 不存在`);
    }

    // 检查是否有已领取的优惠券
    const claimedCount = await this.prisma.clientCoupon.count({
      where: { couponId: id },
    });

    if (claimedCount > 0) {
      throw new BadRequestException('该优惠券已有用户领取，无法删除');
    }

    await this.prisma.coupon.delete({ where: { id } });
    return { message: '删除成功' };
  }

  // ========== 客户优惠券操作 ==========

  /**
   * 客户领取优惠券
   */
  async claim(clientId: string, couponId: string) {
    // 验证优惠券
    const coupon = await this.prisma.coupon.findUnique({
      where: { id: couponId },
    });

    if (!coupon) {
      throw new NotFoundException(`优惠券 #${couponId} 不存在`);
    }

    if (!coupon.isActive) {
      throw new BadRequestException('该优惠券未启用');
    }

    if (coupon.startDate > new Date()) {
      throw new BadRequestException('该优惠券活动尚未开始');
    }

    if (coupon.endDate < new Date()) {
      throw new BadRequestException('该优惠券已过期');
    }

    if (coupon.usedCount >= coupon.totalCount) {
      throw new BadRequestException('该优惠券已领完');
    }

    // 验证客户
    const client = await this.prisma.client.findUnique({
      where: { id: clientId },
    });
    if (!client) {
      throw new NotFoundException(`客户 #${clientId} 不存在`);
    }

    // 检查是否已领取
    const existing = await this.prisma.clientCoupon.findFirst({
      where: { clientId, couponId },
    });
    if (existing) {
      throw new BadRequestException('您已领取过该优惠券');
    }

    // 创建客户优惠券
    const clientCoupon = await this.prisma.clientCoupon.create({
      data: {
        id: `cc_${Date.now()}`,
        clientId,
        couponId,
        expiredAt: coupon.endDate,
      },
      include: {
        coupon: true,
      },
    });

    // 增加已领取计数
    await this.prisma.coupon.update({
      where: { id: couponId },
      data: { usedCount: { increment: 1 } },
    });

    return clientCoupon;
  }

  /**
   * 获取我的优惠券
   */
  async getMyCoupons(clientId: string) {
    const now = new Date();

    const clientCoupons = await this.prisma.clientCoupon.findMany({
      where: {
        clientId,
      },
      include: {
        coupon: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // 分类返回
    const valid = clientCoupons.filter(
      (cc) => !cc.usedAt && cc.expiredAt > now,
    );
    const used = clientCoupons.filter((cc) => cc.usedAt);
    const expired = clientCoupons.filter(
      (cc) => !cc.usedAt && cc.expiredAt <= now,
    );

    return { valid, used, expired, total: clientCoupons.length };
  }

  /**
   * 使用优惠券（验证有效期、最低消费、是否已领取/使用）
   */
  async use(clientCouponId: string, orderAmount?: number) {
    const clientCoupon = await this.prisma.clientCoupon.findUnique({
      where: { id: clientCouponId },
      include: { coupon: true },
    });

    if (!clientCoupon) {
      throw new NotFoundException('客户优惠券不存在');
    }

    if (clientCoupon.usedAt) {
      throw new BadRequestException('优惠券已被使用');
    }

    if (clientCoupon.expiredAt < new Date()) {
      throw new BadRequestException('优惠券已过期');
    }

    // 检查最低消费
    if (
      orderAmount !== undefined &&
      clientCoupon.coupon.minSpend &&
      orderAmount < clientCoupon.coupon.minSpend.toNumber()
    ) {
      throw new BadRequestException(
        `订单金额需满 ${clientCoupon.coupon.minSpend} 才能使用该优惠券`,
      );
    }

    return {
      clientCouponId: clientCoupon.id,
      coupon: clientCoupon.coupon,
      discount: this.calculateDiscount(
        clientCoupon.coupon,
        orderAmount || 0,
      ),
    };
  }

  /**
   * 计算优惠金额
   */
  private calculateDiscount(
    coupon: { type: string; value: Decimal; maxDiscount?: Decimal | null },
    orderAmount: number,
  ): number {
    switch (coupon.type) {
      case 'PERCENTAGE':
        let discount = (orderAmount * coupon.value.toNumber()) / 100;
        if (coupon.maxDiscount && discount > coupon.maxDiscount.toNumber()) {
          discount = coupon.maxDiscount.toNumber();
        }
        return discount;
      case 'FIXED_AMOUNT':
        return Math.min(coupon.value.toNumber(), orderAmount);
      case 'FULL_REDUCTION':
        return coupon.value.toNumber();
      default:
        return 0;
    }
  }
}
