import { IsNotEmpty, IsPhoneNumber, IsOptional, IsString, Length, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * 发送验证码请求 DTO
 */
export class SendCodeDto {
  @ApiProperty({ description: '手机号', example: '13800138000' })
  @IsPhoneNumber('CN', { message: '请输入有效的中国大陆手机号' })
  @IsNotEmpty({ message: '手机号不能为空' })
  phone: string;

  @ApiProperty({ description: '验证码类型', example: 'login', required: false, enum: ['login', 'register', 'resetPassword', 'bindPhone'] })
  @IsString()
  @IsOptional()
  type?: string = 'login';
}

/**
 * 发送预约提醒短信 DTO
 */
export class SendAppointmentReminderDto {
  @ApiProperty({ description: '手机号', example: '13800138000' })
  @IsPhoneNumber('CN')
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ description: '客户姓名', example: '张三' })
  @IsString()
  @IsNotEmpty()
  customerName: string;

  @ApiProperty({ description: '预约日期', example: '2024-01-15' })
  @IsString()
  @IsNotEmpty()
  appointmentDate: string;

  @ApiProperty({ description: '预约时间', example: '14:00' })
  @IsString()
  @IsNotEmpty()
  appointmentTime: string;

  @ApiProperty({ description: '服务项目', example: '面部护理' })
  @IsString()
  @IsNotEmpty()
  serviceName: string;

  @ApiProperty({ description: '门店地址', example: 'BeautyAI 美容中心（旗舰店）', required: false })
  @IsString()
  @IsOptional()
  shopAddress?: string;
}

/**
 * 发送支付成功通知 DTO
 */
export class SendPaymentSuccessDto {
  @ApiProperty({ description: '手机号', example: '13800138000' })
  @IsPhoneNumber('CN')
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ description: '客户姓名', example: '张三' })
  @IsString()
  @IsNotEmpty()
  customerName: string;

  @ApiProperty({ description: '订单金额', example: '299.00' })
  @IsString()
  @IsNotEmpty()
  amount: string;

  @ApiProperty({ description: '服务项目', example: '面部护理' })
  @IsString()
  @IsNotEmpty()
  serviceName: string;
}

/**
 * 发送工资通知 DTO
 */
export class SendPayrollNotificationDto {
  @ApiProperty({ description: '手机号', example: '13800138000' })
  @IsPhoneNumber('CN')
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ description: '员工姓名', example: '李美容师' })
  @IsString()
  @IsNotEmpty()
  employeeName: string;

  @ApiProperty({ description: '工资月份', example: '2024-01' })
  @IsString()
  @IsNotEmpty()
  period: string;

  @ApiProperty({ description: '工资金额', example: '8500.00' })
  @IsString()
  @IsNotEmpty()
  amount: string;
}
