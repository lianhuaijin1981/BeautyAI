import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class ClaimCouponDto {
  @ApiProperty({ description: '优惠券ID' })
  @IsString()
  @IsNotEmpty()
  couponId: string;

  @ApiProperty({ description: '客户ID' })
  @IsString()
  @IsNotEmpty()
  clientId: string;
}

export class UseCouponDto {
  @ApiProperty({ description: '客户优惠券ID' })
  @IsString()
  @IsNotEmpty()
  clientCouponId: string;

  @ApiPropertyOptional({ description: '订单金额' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  orderAmount?: number;
}
