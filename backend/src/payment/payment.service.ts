import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  WechatPayProvider,
  WechatPayJsapiParams,
  WechatPayNotification,
  WechatPayQueryResult,
  WechatPayRefundResult,
} from './wechat-pay.provider';

/**
 * 支付订单创建结果
 */
export interface PaymentCreateResult {
  outTradeNo: string;
  prepayId: string;
  jsapiParams: WechatPayJsapiParams;
  orderId: string;
  amount: number;
  description: string;
  mockMode: boolean;
}

/**
 * 支付状态查询结果
 */
export interface PaymentStatusResult extends WechatPayQueryResult {
  orderStatus?: string;
}

/**
 * 退款结果
 */
export interface PaymentRefundResult extends WechatPayRefundResult {
  orderId: string;
}

/**
 * PaymentService
 * 微信支付业务逻辑层
 * - 创建支付订单并关联业务订单
 * - 处理微信支付回调通知（验签、解密、更新订单状态）
 * - 查询支付状态
 * - 申请退款
 * - 通过 Socket.IO 或事件通知前端支付结果
 */
@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly wechatPayProvider: WechatPayProvider,
  ) {
    // 注册模拟回调处理器（仅在模拟模式下生效）
    this.wechatPayProvider.setMockNotifyHandler(this.handlePaymentNotification.bind(this));
  }

  /**
   * 创建微信支付订单
   * @param orderId - 业务订单ID
   * @returns 前端调起支付所需的参数
   */
  async createPayment(orderId: string): Promise<PaymentCreateResult> {
    // 查询业务订单
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        client: { select: { id: true, name: true, openid: true } },
        appointment: {
          include: { service: { select: { id: true, name: true } } },
        },
      },
    });

    if (!order) {
      throw new NotFoundException(`订单 #${orderId} 不存在`);
    }

    if (order.status !== 'PENDING') {
      throw new BadRequestException(`订单状态为 ${order.status}，不能发起支付`);
    }

    // 生成商户订单号
    const outTradeNo = this.wechatPayProvider.generateOutTradeNo();

    // 构建支付描述
    const description = order.appointment?.service?.name
      ? `BeautyAI-${order.appointment.service.name}`
      : 'BeautyAI-美容服务';

    // 调用微信支付创建订单
    const amount = Number(order.finalAmount);
    const openid = order.client?.openid || 'mock_openid';

    const result = await this.wechatPayProvider.createOrder({
      description,
      outTradeNo,
      amount,
      openid,
      attach: JSON.stringify({ orderId, clientId: order.clientId }),
    });

    // 保存支付记录到数据库
    await this.prisma.paymentRecord.create({
      data: {
        id: `pay_${Date.now()}`,
        orderId,
        outTradeNo,
        prepayId: result.prepayId,
        amount: order.finalAmount,
        status: 'PENDING',
        clientId: order.clientId,
        metadata: {
          description,
          openid,
          jsapiParams: result.jsapiParams,
        } as any,
      },
    });

    this.logger.log(`创建支付订单: orderId=${orderId}, outTradeNo=${outTradeNo}, amount=${amount}`);

    return {
      outTradeNo,
      prepayId: result.prepayId,
      jsapiParams: result.jsapiParams,
      orderId,
      amount,
      description,
      mockMode: process.env.WECHAT_PAY_MOCK === 'true',
    };
  }

  /**
   * 查询支付状态
   * @param outTradeNo - 商户订单号
   */
  async queryPayment(outTradeNo: string): Promise<PaymentStatusResult> {
    // 查询本地支付记录
    const paymentRecord = await this.prisma.paymentRecord.findUnique({
      where: { outTradeNo },
    });

    if (!paymentRecord) {
      throw new NotFoundException(`支付记录不存在: ${outTradeNo}`);
    }

    // 查询微信支付状态
    const wxResult = await this.wechatPayProvider.queryOrder(outTradeNo);

    this.logger.log(`查询支付状态: outTradeNo=${outTradeNo}, tradeState=${wxResult.tradeState}`);

    return {
      ...wxResult,
      orderStatus: paymentRecord.status,
    };
  }

  /**
   * 处理微信支付回调通知
   * @param body - 微信推送的原始请求体
   * @param headers - 请求头（包含签名信息）
   */
  async handleNotify(
    body: string,
    headers?: Record<string, string>,
  ): Promise<{ code: string; message: string }> {
    try {
      let notification: WechatPayNotification;

      if (process.env.WECHAT_PAY_MOCK === 'true') {
        // 模拟模式下直接解析
        notification = JSON.parse(body) as WechatPayNotification;
      } else {
        // 真实模式下验签并解密
        const parsedBody = JSON.parse(body);

        if (!headers) {
          throw new BadRequestException('缺少请求头');
        }

        // 提取签名信息
        const serial = headers['wechatpay-serial'] || '';
        const timestamp = headers['wechatpay-timestamp'] || '';
        const nonce = headers['wechatpay-nonce'] || '';
        const signature = headers['wechatpay-signature'] || '';

        // 验签
        const isValid = this.wechatPayProvider.verifySignature(serial, timestamp, nonce, body, signature);
        if (!isValid) {
          this.logger.error('微信支付回调签名验证失败');
          throw new BadRequestException('签名验证失败');
        }

        // 解密
        const resource = parsedBody.resource;
        if (!resource) {
          throw new BadRequestException('通知数据格式错误');
        }

        notification = this.wechatPayProvider.decryptCiphertext(
          resource.ciphertext,
          resource.associated_data,
          resource.nonce,
        );
      }

      this.logger.log(`收到支付回调: outTradeNo=${notification.outTradeNo}, tradeState=${notification.tradeState}`);

      // 处理支付成功
      if (notification.tradeState === 'SUCCESS') {
        await this.processPaymentSuccess(notification);
      }

      return { code: 'SUCCESS', message: 'OK' };
    } catch (error) {
      this.logger.error('处理支付回调失败:', error.message);
      throw error;
    }
  }

  /**
   * 处理支付成功逻辑
   */
  private async processPaymentSuccess(notification: WechatPayNotification): Promise<void> {
    const { outTradeNo, transactionId, successTime } = notification;

    // 查询支付记录
    const paymentRecord = await this.prisma.paymentRecord.findUnique({
      where: { outTradeNo },
    });

    if (!paymentRecord) {
      this.logger.warn(`支付记录不存在: ${outTradeNo}`);
      return;
    }

    // 避免重复处理
    if (paymentRecord.status === 'SUCCESS') {
      this.logger.log(`支付记录已处理: ${outTradeNo}`);
      return;
    }

    // 更新支付记录
    await this.prisma.paymentRecord.update({
      where: { outTradeNo },
      data: {
        status: 'SUCCESS',
        transactionId,
        paidAt: new Date(successTime),
        metadata: {
          ...((paymentRecord.metadata as any) || {}),
          notification,
        } as any,
      },
    });

    // 更新业务订单状态为已支付
    await this.prisma.order.update({
      where: { id: paymentRecord.orderId },
      data: {
        status: 'PAID',
        paidAt: new Date(),
      },
    });

    // 更新客户消费统计
    await this.prisma.client.update({
      where: { id: paymentRecord.clientId },
      data: {
        totalSpent: { increment: paymentRecord.amount },
        visitCount: { increment: 1 },
        lastVisitAt: new Date(),
      },
    });

    this.logger.log(`支付成功处理完成: outTradeNo=${outTradeNo}, orderId=${paymentRecord.orderId}`);

    // TODO: 通过 WebSocket 或事件通知前端
    // this.eventEmitter.emit('payment.success', { outTradeNo, orderId: paymentRecord.orderId });
  }

  /**
   * 申请退款
   * @param orderId - 业务订单ID
   * @param amount - 退款金额（元），不传则全额退款
   */
  async refund(orderId: string, amount?: number): Promise<PaymentRefundResult> {
    // 查询业务订单
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException(`订单 #${orderId} 不存在`);
    }

    if (order.status !== 'PAID' && order.status !== 'COMPLETED') {
      throw new BadRequestException(`订单状态为 ${order.status}，不能退款`);
    }

    // 查询支付记录
    const paymentRecord = await this.prisma.paymentRecord.findFirst({
      where: { orderId, status: 'SUCCESS' },
      orderBy: { createdAt: 'desc' },
    });

    if (!paymentRecord) {
      throw new BadRequestException('该订单没有成功的支付记录');
    }

    const refundAmount = amount || Number(order.finalAmount);
    const totalAmount = Number(order.finalAmount);

    if (refundAmount > totalAmount) {
      throw new BadRequestException('退款金额不能大于订单金额');
    }

    // 生成退款单号
    const outRefundNo = `REFUND_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    // 调用微信支付退款
    const result = await this.wechatPayProvider.refund({
      outTradeNo: paymentRecord.outTradeNo,
      outRefundNo,
      amount: refundAmount,
      totalAmount,
      reason: '用户申请退款',
    });

    // 更新业务订单状态
    await this.prisma.order.update({
      where: { id: orderId },
      data: { status: 'REFUNDED' },
    });

    // 创建退款记录
    await this.prisma.paymentRecord.create({
      data: {
        id: `refund_${Date.now()}`,
        orderId,
        outTradeNo: outRefundNo,
        amount: refundAmount as any,
        status: 'REFUNDED',
        clientId: order.clientId,
        metadata: {
          type: 'refund',
          originalOutTradeNo: paymentRecord.outTradeNo,
          refundResult: result,
        } as any,
      },
    });

    this.logger.log(`退款处理完成: orderId=${orderId}, refundAmount=${refundAmount}, outRefundNo=${outRefundNo}`);

    return {
      ...result,
      orderId,
    };
  }

  /**
   * 获取支付记录列表
   */
  async getPaymentRecords(orderId?: string, page = 1, pageSize = 20) {
    const where: any = {};
    if (orderId) where.orderId = orderId;

    const [data, total] = await Promise.all([
      this.prisma.paymentRecord.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          order: {
            select: { id: true, status: true, finalAmount: true },
          },
          client: {
            select: { id: true, name: true },
          },
        },
      }),
      this.prisma.paymentRecord.count({ where }),
    ]);

    return { data, total, page, pageSize };
  }
}
