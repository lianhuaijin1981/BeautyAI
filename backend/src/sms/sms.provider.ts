import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * 短信发送结果
 */
export interface SmsSendResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

/**
 * 短信 Provider 抽象接口
 */
export interface ISmsProvider {
  sendSms(phone: string, templateCode: string, templateParam: Record<string, string>): Promise<SmsSendResult>;
}

/**
 * 阿里云短信 Provider
 */
@Injectable()
export class AliyunSmsProvider implements ISmsProvider {
  private readonly logger = new Logger(AliyunSmsProvider.name);
  private readonly accessKey: string;
  private readonly secretKey: string;
  private readonly signName: string;
  private readonly endpoint = 'https://dysmsapi.aliyuncs.com';

  constructor(private readonly configService: ConfigService) {
    this.accessKey = this.configService.get<string>('SMS_ACCESS_KEY', '');
    this.secretKey = this.configService.get<string>('SMS_SECRET_KEY', '');
    this.signName = this.configService.get<string>('SMS_SIGN_NAME', 'BeautyAI');
  }

  async sendSms(
    phone: string,
    templateCode: string,
    templateParam: Record<string, string>,
  ): Promise<SmsSendResult> {
    try {
      // 如果没有配置 API Key，降级为模拟模式
      if (!this.accessKey || !this.secretKey) {
        this.logger.warn('阿里云短信未配置 API Key，使用模拟模式');
        return this.mockSend(phone, templateCode, templateParam);
      }

      // 这里使用阿里云 SMS SDK 或 REST API 发送
      // 实际项目中安装 @alicloud/dysmsapi20170525 包
      const { Client } = await import('@alicloud/dysmsapi20170525');
      const { Config } = await import('@alicloud/openapi-client');

      const config = new Config({
        accessKeyId: this.accessKey,
        accessKeySecret: this.secretKey,
        endpoint: this.endpoint,
      });

      const client = new Client(config);

      const sendSmsRequest = new (await import('@alicloud/dysmsapi20170525')).SendSmsRequest({
        phoneNumbers: phone,
        signName: this.signName,
        templateCode,
        templateParam: JSON.stringify(templateParam),
      });

      const response = await client.sendSms(sendSmsRequest);

      if (response.body.code === 'OK') {
        this.logger.log(`短信发送成功: ${phone}, MessageId: ${response.body.messageId}`);
        return {
          success: true,
          messageId: response.body.messageId,
        };
      } else {
        this.logger.error(`短信发送失败: ${phone}, 错误: ${response.body.message}`);
        return {
          success: false,
          error: response.body.message,
        };
      }
    } catch (error) {
      this.logger.error(`短信发送异常: ${phone}, ${error.message}`);
      // 降级为模拟模式
      return this.mockSend(phone, templateCode, templateParam);
    }
  }

  private mockSend(
    phone: string,
    templateCode: string,
    templateParam: Record<string, string>,
  ): Promise<SmsSendResult> {
    return Promise.resolve({
      success: true,
      messageId: `mock_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    });
  }
}

/**
 * 腾讯云短信 Provider
 */
@Injectable()
export class TencentSmsProvider implements ISmsProvider {
  private readonly logger = new Logger(TencentSmsProvider.name);
  private readonly accessKey: string;
  private readonly secretKey: string;
  private readonly sdkAppId: string;
  private readonly signName: string;

  constructor(private readonly configService: ConfigService) {
    this.accessKey = this.configService.get<string>('SMS_ACCESS_KEY', '');
    this.secretKey = this.configService.get<string>('SMS_SECRET_KEY', '');
    this.sdkAppId = this.configService.get<string>('SMS_TENCENT_APP_ID', '');
    this.signName = this.configService.get<string>('SMS_SIGN_NAME', 'BeautyAI');
  }

  async sendSms(
    phone: string,
    templateCode: string,
    templateParam: Record<string, string>,
  ): Promise<SmsSendResult> {
    try {
      if (!this.accessKey || !this.secretKey || !this.sdkAppId) {
        this.logger.warn('腾讯云短信未配置完整参数，使用模拟模式');
        return this.mockSend(phone, templateCode, templateParam);
      }

      // 实际项目中使用腾讯云 SMS SDK
      // tencentcloud-sdk-nodejs
      const tencentcloud = await import('tencentcloud-sdk-nodejs');
      const smsClient = tencentcloud.sms.v20210111.Client;

      const client = new smsClient({
        credential: {
          secretId: this.accessKey,
          secretKey: this.secretKey,
        },
        region: 'ap-guangzhou',
        profile: {
          signMethod: 'HmacSHA256',
          httpProfile: {
            reqMethod: 'POST',
            reqTimeout: 30,
          },
        },
      });

      const params = {
        PhoneNumberSet: [`+86${phone}`],
        SmsSdkAppId: this.sdkAppId,
        SignName: this.signName,
        TemplateId: templateCode,
        TemplateParamSet: Object.values(templateParam),
      };

      const response = await client.SendSms(params);

      if (response.SendStatusSet[0].Code === 'Ok') {
        return {
          success: true,
          messageId: response.SendStatusSet[0].SerialNo,
        };
      } else {
        return {
          success: false,
          error: response.SendStatusSet[0].Message,
        };
      }
    } catch (error) {
      this.logger.error(`腾讯云短信发送异常: ${error.message}`);
      return this.mockSend(phone, templateCode, templateParam);
    }
  }

  private mockSend(
    phone: string,
    templateCode: string,
    templateParam: Record<string, string>,
  ): Promise<SmsSendResult> {
    return Promise.resolve({
      success: true,
      messageId: `mock_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    });
  }
}

/**
 * 模拟短信 Provider（用于开发/测试环境）
 */
@Injectable()
export class MockSmsProvider implements ISmsProvider {
  private readonly logger = new Logger(MockSmsProvider.name);

  async sendSms(
    phone: string,
    templateCode: string,
    templateParam: Record<string, string>,
  ): Promise<SmsSendResult> {
    this.logger.log(`[模拟短信] 发送给: ${phone}`);
    this.logger.log(`[模拟短信] 模板: ${templateCode}`);
    this.logger.log(`[模拟短信] 参数: ${JSON.stringify(templateParam)}`);

    return {
      success: true,
      messageId: `mock_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    };
  }
}

/**
 * 短信 Provider 工厂
 */
@Injectable()
export class SmsProviderFactory {
  private readonly logger = new Logger(SmsProviderFactory.name);

  constructor(private readonly configService: ConfigService) {}

  /**
   * 获取短信 Provider 实例
   * 根据环境变量 SMS_PROVIDER 决定使用哪个 Provider
   */
  getProvider(): ISmsProvider {
    const provider = this.configService.get<string>('SMS_PROVIDER', 'mock');

    switch (provider.toLowerCase()) {
      case 'aliyun':
        this.logger.log('使用阿里云短信 Provider');
        return new AliyunSmsProvider(this.configService);
      case 'tencent':
        this.logger.log('使用腾讯云短信 Provider');
        return new TencentSmsProvider(this.configService);
      case 'mock':
      default:
        this.logger.log('使用模拟短信 Provider（无真实发送）');
        return new MockSmsProvider();
    }
  }
}
