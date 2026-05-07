import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SmsProviderFactory } from './sms.provider';
import { SendCodeResponseDto, VerifyCodeResponseDto } from './dto/verify-code.dto';

/**
 * 验证码存储结构（Redis 中）
 * Key: sms:code:{phone}:{type}
 * Value: { code: string, attempts: number, createdAt: number }
 * TTL: 300 秒（5 分钟）
 */

/**
 * 短信模板代码配置
 */
const SMS_TEMPLATES = {
  aliyun: {
    verificationCode: 'SMS_12345678',
    appointmentReminder: 'SMS_12345679',
    paymentSuccess: 'SMS_12345680',
    payrollNotification: 'SMS_12345681',
  },
  tencent: {
    verificationCode: '1234567',
    appointmentReminder: '1234568',
    paymentSuccess: '1234569',
    payrollNotification: '1234570',
  },
};

/**
 * 内存验证码存储（生产环境请使用 Redis）
 * 结构: Map<key, { code, expireAt, attempts }>
 */
interface CodeStoreItem {
  code: string;
  expireAt: number;
  attempts: number;
  cooldownEnd?: number;
}

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);
  private readonly codeStore = new Map<string, CodeStoreItem>();
  private readonly CODE_TTL = 5 * 60; // 5 分钟（秒）
  private readonly MAX_ATTEMPTS = 5; // 最大验证尝试次数
  private readonly COOLDOWN_SECONDS = 60; // 发送冷却时间（秒）

  constructor(
    private readonly configService: ConfigService,
    private readonly providerFactory: SmsProviderFactory,
  ) {}

  /**
   * 生成 6 位随机验证码
   */
  private generateCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  /**
   * 构建 Redis key（内存存储的 key）
   */
  private buildKey(phone: string, type: string = 'login'): string {
    return `sms:code:${phone}:${type}`;
  }

  /**
   * 获取 Provider 类型对应的模板
   */
  private getTemplates() {
    const provider = this.configService.get<string>('SMS_PROVIDER', 'mock');
    return SMS_TEMPLATES[provider.toLowerCase() as keyof typeof SMS_TEMPLATES] || SMS_TEMPLATES.aliyun;
  }

  /**
   * 发送验证码
   *
   * 流程：
   * 1. 检查冷却时间
   * 2. 生成 6 位随机码
   * 3. 存储到内存（5 分钟过期，生产环境用 Redis）
   * 4. 调用短信 API 发送
   */
  async sendVerificationCode(
    phone: string,
    type: string = 'login',
  ): Promise<SendCodeResponseDto> {
    const key = this.buildKey(phone, type);
    const existing = this.codeStore.get(key);

    // 检查冷却时间
    if (existing?.cooldownEnd && Date.now() < existing.cooldownEnd) {
      const remainingSeconds = Math.ceil((existing.cooldownEnd - Date.now()) / 1000);
      this.logger.warn(`手机号 ${phone} 发送过于频繁，剩余冷却 ${remainingSeconds} 秒`);
      return {
        success: false,
        message: `发送过于频繁，请 ${remainingSeconds} 秒后重试`,
        cooldownSeconds: remainingSeconds,
      };
    }

    // 检查当天发送次数（简单限制）
    const dailyCount = this.getDailySendCount(phone);
    if (dailyCount >= 10) {
      this.logger.warn(`手机号 ${phone} 当天发送次数已达上限`);
      return {
        success: false,
        message: '当天发送次数已达上限，请明天再试',
      };
    }

    // 生成验证码
    const code = this.generateCode();
    const now = Date.now();

    // 存储到内存（生产环境用 Redis + TTL）
    this.codeStore.set(key, {
      code,
      expireAt: now + this.CODE_TTL * 1000,
      attempts: 0,
      cooldownEnd: now + this.COOLDOWN_SECONDS * 1000,
    });

    // 清理过期数据
    this.cleanupExpiredCodes();

    // 调用短信 Provider 发送
    const provider = this.providerFactory.getProvider();
    const templates = this.getTemplates();

    const result = await provider.sendSms(phone, templates.verificationCode, {
      code,
      expireMinutes: '5',
    });

    if (result.success) {
      this.logger.log(`验证码已发送: ${phone}, code: ${code}, provider: ${this.configService.get('SMS_PROVIDER', 'mock')}`);

      // 如果是模拟模式，在日志中打印验证码
      if (this.configService.get<string>('SMS_PROVIDER', 'mock') === 'mock') {
        this.logger.log(`[MOCK] 验证码: ${code} (5分钟内有效)`);
      }

      return {
        success: true,
        message: '验证码已发送',
        cooldownSeconds: this.COOLDOWN_SECONDS,
      };
    } else {
      this.codeStore.delete(key);
      return {
        success: false,
        message: `发送失败: ${result.error}`,
      };
    }
  }

  /**
   * 验证验证码
   *
   * 流程：
   * 1. 从存储中读取验证码
   * 2. 检查是否过期
   * 3. 比对验证码
   * 4. 检查尝试次数
   * 5. 验证成功后删除验证码
   */
  async verifyCode(phone: string, code: string, type: string = 'login'): Promise<VerifyCodeResponseDto> {
    const key = this.buildKey(phone, type);
    const stored = this.codeStore.get(key);

    // 不存在
    if (!stored) {
      return {
        success: false,
        message: '验证码不存在或已过期，请重新获取',
      };
    }

    // 已过期
    if (Date.now() > stored.expireAt) {
      this.codeStore.delete(key);
      return {
        success: false,
        message: '验证码已过期，请重新获取',
      };
    }

    // 尝试次数过多
    if (stored.attempts >= this.MAX_ATTEMPTS) {
      this.codeStore.delete(key);
      return {
        success: false,
        message: '验证失败次数过多，请重新获取验证码',
      };
    }

    // 验证码不匹配
    if (stored.code !== code) {
      stored.attempts += 1;
      const remainingAttempts = this.MAX_ATTEMPTS - stored.attempts;
      return {
        success: false,
        message: `验证码错误，还剩 ${remainingAttempts} 次机会`,
      };
    }

    // 验证成功，删除验证码
    this.codeStore.delete(key);
    this.logger.log(`验证码验证成功: ${phone}`);

    return {
      success: true,
      message: '验证成功',
      tempToken: `temp_${Buffer.from(`${phone}:${Date.now()}`).toString('base64')}`,
    };
  }

  /**
   * 发送预约提醒短信
   */
  async sendAppointmentReminder(
    phone: string,
    appointment: {
      customerName?: string;
      appointmentDate?: string | Date;
      startTime?: string;
      serviceName?: string;
      shopAddress?: string;
    },
  ): Promise<boolean> {
    const provider = this.providerFactory.getProvider();
    const templates = this.getTemplates();

    const dateStr = appointment.appointmentDate
      ? typeof appointment.appointmentDate === 'string'
        ? appointment.appointmentDate
        : appointment.appointmentDate.toISOString().split('T')[0]
      : '';

    const result = await provider.sendSms(phone, templates.appointmentReminder, {
      name: appointment.customerName || '尊敬的客户',
      date: dateStr,
      time: appointment.startTime || '',
      service: appointment.serviceName || '',
      address: appointment.shopAddress || 'BeautyAI 美容中心',
    });

    this.logger.log(`预约提醒短信已发送: ${phone}`);
    return result.success;
  }

  /**
   * 发送支付成功通知
   */
  async sendPaymentSuccess(
    phone: string,
    order: {
      customerName?: string;
      finalAmount?: number;
      serviceName?: string;
    },
  ): Promise<boolean> {
    const provider = this.providerFactory.getProvider();
    const templates = this.getTemplates();

    const result = await provider.sendSms(phone, templates.paymentSuccess, {
      name: order.customerName || '尊敬的客户',
      amount: order.finalAmount?.toFixed(2) || '0.00',
      service: order.serviceName || '',
      time: new Date().toLocaleString('zh-CN'),
    });

    this.logger.log(`支付成功短信已发送: ${phone}`);
    return result.success;
  }

  /**
   * 发送工资发放通知
   */
  async sendPayrollNotification(
    phone: string,
    payroll: {
      employeeName?: string;
      period?: string;
      totalSalary?: number;
    },
  ): Promise<boolean> {
    const provider = this.providerFactory.getProvider();
    const templates = this.getTemplates();

    const result = await provider.sendSms(phone, templates.payrollNotification, {
      name: payroll.employeeName || '尊敬的同事',
      period: payroll.period || '',
      amount: payroll.totalSalary?.toFixed(2) || '0.00',
    });

    this.logger.log(`工资通知短信已发送: ${phone}`);
    return result.success;
  }

  // ==================== 私有方法 ====================

  /**
   * 获取当天发送次数（简单实现）
   */
  private getDailySendCount(phone: string): number {
    const today = new Date().toDateString();
    let count = 0;
    for (const [key, value] of this.codeStore.entries()) {
      if (key.includes(phone) && new Date(value.expireAt).toDateString() === today) {
        count++;
      }
    }
    return count;
  }

  /**
   * 清理过期验证码
   */
  private cleanupExpiredCodes(): void {
    const now = Date.now();
    for (const [key, value] of this.codeStore.entries()) {
      if (now > value.expireAt) {
        this.codeStore.delete(key);
      }
    }
  }
}
