import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CouponType } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

export class CouponResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty({ enum: CouponType })
  type: CouponType;

  @ApiProperty({ type: 'string' })
  value: Decimal;

  @ApiPropertyOptional({ type: 'string' })
  minSpend?: Decimal;

  @ApiPropertyOptional({ type: 'string' })
  maxDiscount?: Decimal;

  @ApiProperty()
  startDate: Date;

  @ApiProperty()
  endDate: Date;

  @ApiProperty()
  totalCount: number;

  @ApiProperty()
  usedCount: number;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class ClientCouponResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  clientId: string;

  @ApiProperty()
  couponId: string;

  @ApiPropertyOptional()
  usedAt?: Date;

  @ApiProperty()
  expiredAt: Date;

  @ApiPropertyOptional()
  coupon?: CouponResponseDto;
}
