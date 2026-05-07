import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePaymentDto {
  @ApiProperty({ description: '订单ID', example: 'ord_1234567890' })
  @IsString()
  @IsNotEmpty({ message: '订单ID不能为空' })
  orderId: string;
}
