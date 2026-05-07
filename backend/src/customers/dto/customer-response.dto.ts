import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Decimal } from '@prisma/client/runtime/library';

export class CustomerResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  userId: string;

  @ApiProperty()
  name: string;

  @ApiPropertyOptional()
  avatar?: string;

  @ApiPropertyOptional()
  skinType?: string;

  @ApiPropertyOptional({ type: 'object' })
  preferences?: Record<string, any>;

  @ApiProperty({ type: [String] })
  allergies: string[];

  @ApiProperty({ default: 0 })
  memberLevel: number;

  @ApiProperty({ type: 'string' })
  totalSpent: Decimal;

  @ApiProperty({ default: 0 })
  visitCount: number;

  @ApiPropertyOptional()
  lastVisitAt?: Date;

  @ApiProperty({ type: [String] })
  tags: string[];

  @ApiPropertyOptional()
  notes?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class CustomerDetailResponseDto extends CustomerResponseDto {
  @ApiPropertyOptional({ description: '预约记录' })
  appointments?: any[];

  @ApiPropertyOptional({ description: '订单记录' })
  orders?: any[];

  @ApiPropertyOptional({ description: '评价记录' })
  reviews?: any[];
}
