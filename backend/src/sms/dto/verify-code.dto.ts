import { IsNotEmpty, IsPhoneNumber, IsString, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * 验证验证码请求 DTO
 */
export class VerifyCodeDto {
  @ApiProperty({ description: '手机号', example: '13800138000' })
  @IsPhoneNumber('CN', { message: '请输入有效的中国大陆手机号' })
  @IsNotEmpty({ message: '手机号不能为空' })
  phone: string;

  @ApiProperty({ description: '验证码', example: '123456' })
  @IsString()
  @Length(6, 6, { message: '验证码必须为6位数字' })
  @IsNotEmpty({ message: '验证码不能为空' })
  code: string;
}

/**
 * 验证验证码响应 DTO
 */
export class VerifyCodeResponseDto {
  @ApiProperty({ description: '是否验证成功' })
  success: boolean;

  @ApiProperty({ description: '提示消息' })
  message: string;

  @ApiProperty({ description: '临时 token（验证成功后可用于后续操作）', required: false })
  tempToken?: string;
}

/**
 * 发送验证码响应 DTO
 */
export class SendCodeResponseDto {
  @ApiProperty({ description: '是否发送成功' })
  success: boolean;

  @ApiProperty({ description: '提示消息' })
  message: string;

  @ApiProperty({ description: '剩余可发送次数', required: false })
  remainingAttempts?: number;

  @ApiProperty({ description: '冷却时间（秒）', required: false })
  cooldownSeconds?: number;
}
