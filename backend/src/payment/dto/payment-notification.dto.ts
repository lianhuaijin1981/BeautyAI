import { IsString, IsOptional } from 'class-validator';

/**
 * 微信支付回调通知参数（微信推送的原始数据结构）
 */
export class PaymentNotificationDto {
  @IsString()
  @IsOptional()
  id?: string;

  @IsString()
  @IsOptional()
  create_time?: string;

  @IsString()
  @IsOptional()
  resource_type?: string;

  @IsString()
  @IsOptional()
  event_type?: string;

  @IsString()
  @IsOptional()
  summary?: string;

  resource?: {
    original_type: string;
    algorithm: string;
    ciphertext: string;
    associated_data: string;
    nonce: string;
  };
}
