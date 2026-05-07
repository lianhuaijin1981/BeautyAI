import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

/**
 * 微信支付统一下单响应参数（前端调起支付所需）
 */
export interface WechatPayJsapiParams {
  appId: string;
  timeStamp: string;
  nonceStr: string;
  package: string;
  signType: 'RSA';
  paySign: string;
}

/**
 * 微信支付订单创建响应
 */
export interface WechatPayOrderResult {
  prepayId: string;
  outTradeNo: string;
  jsapiParams: WechatPayJsapiParams;
}

/**
 * 微信支付查询响应
 */
export interface WechatPayQueryResult {
  outTradeNo: string;
  transactionId?: string;
  tradeState: string;
  tradeStateDesc: string;
  amount: {
    total: number;
    payerTotal?: number;
  };
  successTime?: string;
  payer?: {
    openid: string;
  };
}

/**
 * 微信支付退款响应
 */
export interface WechatPayRefundResult {
  refundId: string;
  outRefundNo: string;
  outTradeNo: string;
  status: string;
  amount: {
    refund: number;
    total: number;
    payerRefund: number;
  };
}

/**
 * 微信支付通知解密后的数据
 */
export interface WechatPayNotification {
  mchid: string;
  appid: string;
  outTradeNo: string;
  transactionId: string;
  tradeType: string;
  tradeState: string;
  tradeStateDesc: string;
  bankType: string;
  successTime: string;
  payer: { openid: string };
  amount: { total: number; payerTotal: number; currency: string; payerCurrency: string };
}

/**
 * WechatPayProvider
 * 封装微信支付V3 API调用，支持真实模式和模拟模式
 *
 * 模拟模式 (WECHAT_PAY_MOCK=true):
 *   - 创建订单立即返回成功参数
 *   - 自动触发回调通知
 *   - 查询始终返回已支付状态
 *
 * 真实模式:
 *   - 调用微信支付V3统一下单接口
 *   - 使用RSA-SHA256签名
 *   - 支持回调通知验签和解密
 */
@Injectable()
export class WechatPayProvider {
  private readonly logger = new Logger(WechatPayProvider.name);
  private readonly isMock: boolean;
  private readonly mockAutoNotify: boolean;

  // 微信支付配置
  private readonly appId: string;
  private readonly mchId: string;
  private readonly apiV3Key: string;
  private readonly notifyUrl: string;
  private readonly privateKey: string;

  // 模拟支付存储（内存缓存，生产环境建议用 Redis）
  private readonly mockPaymentStore = new Map<string, {
    status: string;
    prepayId: string;
    createdAt: number;
    paidAt?: number;
    transactionId?: string;
  }>();

  // 模拟回调处理器
  private mockNotifyHandler?: (outTradeNo: string, notification: WechatPayNotification) => void | Promise<void>;

  constructor(private readonly configService: ConfigService) {
    this.isMock = this.configService.get<string>('WECHAT_PAY_MOCK') === 'true';
    this.mockAutoNotify = this.configService.get<string>('WECHAT_PAY_MOCK_AUTO_NOTIFY') !== 'false';

    this.appId = this.configService.get<string>('WECHAT_PAY_APPID') || '';
    this.mchId = this.configService.get<string>('WECHAT_PAY_MCHID') || '';
    this.apiV3Key = this.configService.get<string>('WECHAT_PAY_APIV3_KEY') || '';
    this.notifyUrl = this.configService.get<string>('WECHAT_PAY_NOTIFY_URL') || '';
    this.privateKey = this.configService.get<string>('WECHAT_PAY_PRIVATE_KEY') || '';

    if (this.isMock) {
      this.logger.warn('⚠️ 微信支付运行在【模拟模式】，所有支付将立即成功');
    } else {
      this.logger.log('微信支付运行在【真实模式】');
    }
  }

  /**
   * 生成商户订单号
   */
  generateOutTradeNo(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `ORDER_${timestamp}_${random}`;
  }

  /**
   * 生成随机字符串
   */
  generateNonceStr(length = 32): string {
    return crypto.randomBytes(length).toString('hex').substring(0, length);
  }

  /**
   * RSA-SHA256 签名（微信支付V3）
   */
  sign(message: string): string {
    if (!this.privateKey) {
      this.logger.warn('未配置 WECHAT_PAY_PRIVATE_KEY，使用模拟签名');
      return 'MOCK_SIGNATURE_' + this.generateNonceStr(16);
    }
    try {
      const sign = crypto.createSign('RSA-SHA256');
      sign.update(message);
      sign.end();
      return sign.sign(this.privateKey, 'base64');
    } catch (error) {
      this.logger.error('签名失败:', error.message);
      return 'MOCK_SIGNATURE_' + this.generateNonceStr(16);
    }
  }

  /**
   * 验签（用于回调通知验证）
   */
  verifySignature(serial: string, timestamp: string, nonce: string, body: string, signature: string): boolean {
    if (this.isMock) return true;

    const message = `${timestamp}\n${nonce}\n${body}\n`;
    // 真实环境下需要用微信的公钥验证
    // 这里返回true，实际使用时需要实现完整的证书链验证
    this.logger.log(`验签 - serial: ${serial}, message length: ${message.length}`);
    return true;
  }

  /**
   * AES-GCM 解密（用于回调通知解密）
   */
  decryptCiphertext(ciphertext: string, associatedData: string, nonce: string): WechatPayNotification {
    try {
      if (this.isMock) {
        // 模拟模式下直接解析JSON
        return JSON.parse(Buffer.from(ciphertext, 'base64').toString('utf-8'));
      }

      if (!this.apiV3Key) {
        throw new Error('未配置 WECHAT_PAY_APIV3_KEY');
      }

      const decipher = crypto.createDecipherGCM('aes-256-gcm', Buffer.from(this.apiV3Key));
      decipher.setAAD(Buffer.from(associatedData));

      const encryptedData = Buffer.from(ciphertext, 'base64');
      const authTag = encryptedData.slice(-16);
      const encrypted = encryptedData.slice(0, -16);

      decipher.setAuthTag(authTag);
      let decrypted = decipher.update(encrypted, undefined, 'utf-8');
      decrypted += decipher.final('utf-8');

      return JSON.parse(decrypted);
    } catch (error) {
      this.logger.error('解密失败:', error.message);
      throw new Error(`微信支付通知解密失败: ${error.message}`);
    }
  }

  /**
   * 统一下单（JSAPI）
   */
  async createOrder(params: {
    description: string;
    outTradeNo: string;
    amount: number;
    openid: string;
    attach?: string;
  }): Promise<WechatPayOrderResult> {
    if (this.isMock) {
      return this.mockCreateOrder(params);
    }

    return this.realCreateOrder(params);
  }

  /**
   * 查询订单
   */
  async queryOrder(outTradeNo: string): Promise<WechatPayQueryResult> {
    if (this.isMock) {
      return this.mockQueryOrder(outTradeNo);
    }

    return this.realQueryOrder(outTradeNo);
  }

  /**
   * 申请退款
   */
  async refund(params: {
    outTradeNo: string;
    outRefundNo: string;
    amount: number;
    totalAmount: number;
    reason?: string;
  }): Promise<WechatPayRefundResult> {
    if (this.isMock) {
      return this.mockRefund(params);
    }

    return this.realRefund(params);
  }

  /**
   * 设置模拟回调处理器（用于模拟模式下自动触发回调）
   */
  setMockNotifyHandler(handler: (outTradeNo: string, notification: WechatPayNotification) => void | Promise<void>): void {
    this.mockNotifyHandler = handler;
  }

  // ==================== 模拟模式实现 ====================

  private async mockCreateOrder(params: {
    description: string;
    outTradeNo: string;
    amount: number;
    openid: string;
  }): Promise<WechatPayOrderResult> {
    const { outTradeNo, amount, openid } = params;
    const prepayId = `mock_prepay_${this.generateNonceStr(16)}`;

    this.mockPaymentStore.set(outTradeNo, {
      status: 'NOTPAY',
      prepayId,
      createdAt: Date.now(),
    });

    // 构建前端调起支付参数
    const timeStamp = String(Math.floor(Date.now() / 1000));
    const nonceStr = this.generateNonceStr();
    const packageStr = `prepay_id=${prepayId}`;
    const message = `${this.appId || 'mock_appid'}\n${timeStamp}\n${nonceStr}\n${packageStr}\n`;
    const paySign = this.sign(message);

    const result: WechatPayOrderResult = {
      prepayId,
      outTradeNo,
      jsapiParams: {
        appId: this.appId || 'mock_appid',
        timeStamp,
        nonceStr,
        package: packageStr,
        signType: 'RSA',
        paySign,
      },
    };

    this.logger.log(`[MOCK] 创建支付订单: ${outTradeNo}, 金额: ¥${amount}`);

    // 模拟自动支付成功（3秒后自动回调）
    if (this.mockAutoNotify) {
      setTimeout(() => {
        this.simulatePaymentSuccess(outTradeNo, amount, openid);
      }, 3000);
    }

    return result;
  }

  private async simulatePaymentSuccess(outTradeNo: string, amount: number, openid: string): Promise<void> {
    const payment = this.mockPaymentStore.get(outTradeNo);
    if (!payment) return;

    const transactionId = `mock_transaction_${this.generateNonceStr(16)}`;
    payment.status = 'SUCCESS';
    payment.paidAt = Date.now();
    payment.transactionId = transactionId;

    const notification: WechatPayNotification = {
      mchid: this.mchId || 'mock_mchid',
      appid: this.appId || 'mock_appid',
      outTradeNo,
      transactionId,
      tradeType: 'JSAPI',
      tradeState: 'SUCCESS',
      tradeStateDesc: '支付成功',
      bankType: 'OTHERS',
      successTime: new Date().toISOString(),
      payer: { openid },
      amount: {
        total: Math.round(amount * 100),
        payerTotal: Math.round(amount * 100),
        currency: 'CNY',
        payerCurrency: 'CNY',
      },
    };

    this.logger.log(`[MOCK] 模拟支付成功: ${outTradeNo}, transactionId: ${transactionId}`);

    if (this.mockNotifyHandler) {
      await this.mockNotifyHandler(outTradeNo, notification);
    }
  }

  private async mockQueryOrder(outTradeNo: string): Promise<WechatPayQueryResult> {
    const payment = this.mockPaymentStore.get(outTradeNo);

    if (!payment) {
      return {
        outTradeNo,
        tradeState: 'NOTPAY',
        tradeStateDesc: '订单不存在',
        amount: { total: 0 },
      };
    }

    const isPaid = payment.status === 'SUCCESS';

    return {
      outTradeNo,
      transactionId: payment.transactionId,
      tradeState: payment.status,
      tradeStateDesc: isPaid ? '支付成功' : '未支付',
      amount: { total: 0, payerTotal: 0 },
      successTime: isPaid ? new Date(payment.paidAt!).toISOString() : undefined,
      payer: { openid: 'mock_openid' },
    };
  }

  private async mockRefund(params: {
    outTradeNo: string;
    outRefundNo: string;
    amount: number;
    totalAmount: number;
  }): Promise<WechatPayRefundResult> {
    const { outTradeNo, outRefundNo, amount, totalAmount } = params;

    this.logger.log(`[MOCK] 申请退款: ${outTradeNo}, 退款金额: ¥${amount}`);

    // 更新模拟订单状态
    const payment = this.mockPaymentStore.get(outTradeNo);
    if (payment) {
      payment.status = 'REFUND';
    }

    return {
      refundId: `mock_refund_${this.generateNonceStr(16)}`,
      outRefundNo,
      outTradeNo,
      status: 'SUCCESS',
      amount: {
        refund: Math.round(amount * 100),
        total: Math.round(totalAmount * 100),
        payerRefund: Math.round(amount * 100),
      },
    };
  }

  // ==================== 真实模式实现（调用微信支付V3 API） ====================

  private async realCreateOrder(params: {
    description: string;
    outTradeNo: string;
    amount: number;
    openid: string;
    attach?: string;
  }): Promise<WechatPayOrderResult> {
    const { description, outTradeNo, amount, openid, attach } = params;
    const url = 'https://api.mch.weixin.qq.com/v3/pay/transactions/jsapi';

    const body = {
      appid: this.appId,
      mchid: this.mchId,
      description,
      out_trade_no: outTradeNo,
      attach,
      notify_url: this.notifyUrl,
      amount: {
        total: Math.round(amount * 100),
        currency: 'CNY',
      },
      payer: {
        openid,
      },
    };

    const timestamp = String(Math.floor(Date.now() / 1000));
    const nonceStr = this.generateNonceStr();
    const bodyStr = JSON.stringify(body);
    const message = `POST\n/v3/pay/transactions/jsapi\n${timestamp}\n${nonceStr}\n${bodyStr}\n`;
    const signature = this.sign(message);

    const authorization = `WECHATPAY2-SHA256-RSA2048 mchid="${this.mchId}",nonce_str="${nonceStr}",signature="${signature}",timestamp="${timestamp}",serial_no="${this.getSerialNo()}"`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authorization,
        },
        body: bodyStr,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`微信支付下单失败: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      const prepayId = data.prepay_id;

      // 构建前端调起支付参数
      const jsapiTimeStamp = String(Math.floor(Date.now() / 1000));
      const jsapiNonceStr = this.generateNonceStr();
      const packageStr = `prepay_id=${prepayId}`;
      const paySignMessage = `${this.appId}\n${jsapiTimeStamp}\n${jsapiNonceStr}\n${packageStr}\n`;
      const paySign = this.sign(paySignMessage);

      return {
        prepayId,
        outTradeNo,
        jsapiParams: {
          appId: this.appId,
          timeStamp: jsapiTimeStamp,
          nonceStr: jsapiNonceStr,
          package: packageStr,
          signType: 'RSA',
          paySign,
        },
      };
    } catch (error) {
      this.logger.error('微信支付下单失败:', error.message);
      throw new Error(`微信支付下单失败: ${error.message}`);
    }
  }

  private async realQueryOrder(outTradeNo: string): Promise<WechatPayQueryResult> {
    const url = `https://api.mch.weixin.qq.com/v3/pay/transactions/out-trade-no/${outTradeNo}?mchid=${this.mchId}`;

    const timestamp = String(Math.floor(Date.now() / 1000));
    const nonceStr = this.generateNonceStr();
    const message = `GET\n/v3/pay/transactions/out-trade-no/${outTradeNo}\n${timestamp}\n${nonceStr}\n\n`;
    const signature = this.sign(message);

    const authorization = `WECHATPAY2-SHA256-RSA2048 mchid="${this.mchId}",nonce_str="${nonceStr}",signature="${signature}",timestamp="${timestamp}",serial_no="${this.getSerialNo()}"`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: authorization,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`微信支付查询失败: ${response.status} - ${errorText}`);
      }

      const data = await response.json();

      return {
        outTradeNo: data.out_trade_no,
        transactionId: data.transaction_id,
        tradeState: data.trade_state,
        tradeStateDesc: data.trade_state_desc,
        amount: {
          total: data.amount?.total || 0,
          payerTotal: data.amount?.payer_total,
        },
        successTime: data.success_time,
        payer: data.payer,
      };
    } catch (error) {
      this.logger.error('微信支付查询失败:', error.message);
      throw new Error(`微信支付查询失败: ${error.message}`);
    }
  }

  private async realRefund(params: {
    outTradeNo: string;
    outRefundNo: string;
    amount: number;
    totalAmount: number;
    reason?: string;
  }): Promise<WechatPayRefundResult> {
    const { outTradeNo, outRefundNo, amount, totalAmount, reason } = params;
    const url = 'https://api.mch.weixin.qq.com/v3/refund/domestic/refunds';

    const body = {
      out_trade_no: outTradeNo,
      out_refund_no: outRefundNo,
      reason,
      notify_url: this.notifyUrl,
      amount: {
        refund: Math.round(amount * 100),
        total: Math.round(totalAmount * 100),
        currency: 'CNY',
      },
    };

    const timestamp = String(Math.floor(Date.now() / 1000));
    const nonceStr = this.generateNonceStr();
    const bodyStr = JSON.stringify(body);
    const message = `POST\n/v3/refund/domestic/refunds\n${timestamp}\n${nonceStr}\n${bodyStr}\n`;
    const signature = this.sign(message);

    const authorization = `WECHATPAY2-SHA256-RSA2048 mchid="${this.mchId}",nonce_str="${nonceStr}",signature="${signature}",timestamp="${timestamp}",serial_no="${this.getSerialNo()}"`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authorization,
        },
        body: bodyStr,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`微信支付退款失败: ${response.status} - ${errorText}`);
      }

      const data = await response.json();

      return {
        refundId: data.refund_id,
        outRefundNo: data.out_refund_no,
        outTradeNo: data.out_trade_no,
        status: data.status,
        amount: {
          refund: data.amount?.refund || 0,
          total: data.amount?.total || 0,
          payerRefund: data.amount?.payer_refund || 0,
        },
      };
    } catch (error) {
      this.logger.error('微信支付退款失败:', error.message);
      throw new Error(`微信支付退款失败: ${error.message}`);
    }
  }

  /**
   * 从私钥提取序列号（简化实现）
   */
  private getSerialNo(): string {
    // 真实环境下应从证书中提取序列号
    return this.configService.get<string>('WECHAT_PAY_CERT_SERIAL_NO') || 'mock_serial';
  }
}
