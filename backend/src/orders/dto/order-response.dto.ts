import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { OrderStatus } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

export class OrderResponseDto {
  @ApiProperty()
  id: string;

  @ApiPropertyOptional()
  appointmentId?: string;

  @ApiProperty()
  clientId: string;

  @ApiPropertyOptional()
  beauticianId?: string;

  @ApiProperty({ type: 'string' })
  totalAmount: Decimal;

  @ApiProperty({ type: 'string' })
  discountAmount: Decimal;

  @ApiProperty({ type: 'string' })
  finalAmount: Decimal;

  @ApiProperty({ enum: OrderStatus })
  status: OrderStatus;

  @ApiPropertyOptional()
  paidAt?: Date;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class OrderDetailResponseDto extends OrderResponseDto {
  @ApiPropertyOptional({ description: '关联预约信息' })
  appointment?: any;

  @ApiPropertyOptional({ description: '客户信息' })
  client?: any;

  @ApiPropertyOptional({ description: '美容师信息' })
  beautician?: any;
}

export class OrderSummaryDto {
  @ApiProperty({ description: '今日订单金额' })
  todayAmount: number;

  @ApiProperty({ description: '今日订单数' })
  todayCount: number;

  @ApiProperty({ description: '本周订单金额' })
  weekAmount: number;

  @ApiProperty({ description: '本周订单数' })
  weekCount: number;

  @ApiProperty({ description: '本月订单金额' })
  monthAmount: number;

  @ApiProperty({ description: '本月订单数' })
  monthCount: number;
}
