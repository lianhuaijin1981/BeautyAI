import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class QueryPaymentDto {
  @ApiProperty({ description: '商户订单号', example: 'ORDER_1704000000000_a1b2c3' })
  @IsString()
  @IsNotEmpty({ message: '商户订单号不能为空' })
  outTradeNo: string;
}
