import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Decimal } from '@prisma/client/runtime/library';

export class BeauticianResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  userId: string;

  @ApiProperty()
  name: string;

  @ApiPropertyOptional()
  avatar?: string;

  @ApiPropertyOptional()
  bio?: string;

  @ApiProperty({ type: [String] })
  specialties: string[];

  @ApiProperty({ type: [String] })
  certificates: string[];

  @ApiProperty({ type: 'string' })
  baseSalary: Decimal;

  @ApiProperty({ type: 'string' })
  commissionRate: Decimal;

  @ApiProperty({ type: 'string' })
  rating: Decimal;

  @ApiProperty()
  reviewCount: number;

  @ApiProperty()
  status: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class BeauticianDetailResponseDto extends BeauticianResponseDto {
  @ApiPropertyOptional({ description: '排班信息' })
  schedules?: any[];

  @ApiPropertyOptional({ description: '评价统计' })
  reviews?: any[];
}

export class ScheduleResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  beauticianId: string;

  @ApiProperty()
  date: Date;

  @ApiProperty()
  startTime: string;

  @ApiProperty()
  endTime: string;

  @ApiProperty()
  isAvailable: boolean;

  @ApiProperty()
  isRest: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
