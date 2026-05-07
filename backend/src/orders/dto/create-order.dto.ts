import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateOrderDto {
  @ApiPropertyOptional({ description: '关联预约ID（可从预约直接生成订单）' })
  @IsOptional()
  @IsString()
  appointmentId?: string;

  @ApiProperty({ description: '客户ID' })
  @IsString()
  @IsNotEmpty()
  clientId: string;

  @ApiPropertyOptional({ description: '美容师ID' })
  @IsOptional()
  @IsString()
  beauticianId?: string;

  @ApiProperty({ description: '订单总金额' })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  totalAmount: number;

  @ApiPropertyOptional({ description: '优惠金额', default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  discountAmount?: number = 0;

  @ApiPropertyOptional({ description: '使用的优惠券ID' })
  @IsOptional()
  @IsString()
  clientCouponId?: string;
}
