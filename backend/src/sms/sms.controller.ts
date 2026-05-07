import { Body, Controller, Post, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SmsService } from './sms.service';
import { SendCodeDto } from './dto/send-code.dto';
import { VerifyCodeDto, VerifyCodeResponseDto, SendCodeResponseDto } from './dto/verify-code.dto';

@ApiTags('短信服务')
@Controller('sms')
export class SmsController {
  constructor(private readonly smsService: SmsService) {}

  /**
   * 发送验证码
   */
  @Post('send-code')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '发送短信验证码', description: '向指定手机号发送 6 位数字验证码，5 分钟内有效' })
  @ApiResponse({ status: 200, description: '发送成功', type: SendCodeResponseDto })
  @ApiResponse({ status: 400, description: '参数错误或发送过于频繁' })
  async sendCode(@Body() dto: SendCodeDto): Promise<SendCodeResponseDto> {
    return this.smsService.sendVerificationCode(dto.phone, dto.type);
  }

  /**
   * 验证验证码
   */
  @Post('verify-code')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '验证短信验证码', description: '验证用户输入的 6 位验证码是否正确' })
  @ApiResponse({ status: 200, description: '验证成功', type: VerifyCodeResponseDto })
  @ApiResponse({ status: 400, description: '验证码错误或已过期' })
  async verifyCode(@Body() dto: VerifyCodeDto): Promise<VerifyCodeResponseDto> {
    return this.smsService.verifyCode(dto.phone, dto.code);
  }
}
