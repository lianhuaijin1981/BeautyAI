import { IsString, IsNotEmpty, IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RefundDto {
  @ApiProperty({ description: '订单ID', example: 'ord_1234567890' })
  @IsString()
  @IsNotEmpty({ message: '订单ID不能为空' })
  orderId: string;

  @ApiProperty({ description: '退款金额（元）', example: 299.0 })
  @IsNumber()
  @Min(0.01, { message: '退款金额必须大于0' })
  amount: number;
}
