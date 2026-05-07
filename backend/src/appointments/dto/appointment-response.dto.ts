import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AppointmentStatus } from '@prisma/client';

export class AppointmentResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  clientId: string;

  @ApiProperty()
  beauticianId: string;

  @ApiProperty()
  serviceId: string;

  @ApiProperty()
  date: Date;

  @ApiProperty()
  startTime: string;

  @ApiProperty()
  endTime: string;

  @ApiProperty({ enum: AppointmentStatus })
  status: AppointmentStatus;

  @ApiPropertyOptional()
  notes?: string;

  @ApiPropertyOptional()
  verifyCode?: string;

  @ApiPropertyOptional()
  verifiedAt?: Date;

  @ApiPropertyOptional()
  cancelledReason?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class AppointmentDetailResponseDto extends AppointmentResponseDto {
  @ApiPropertyOptional()
  client?: {
    id: string;
    name: string;
    avatar?: string;
    phone?: string;
  };

  @ApiPropertyOptional()
  beautician?: {
    id: string;
    name: string;
    avatar?: string;
  };

  @ApiPropertyOptional()
  service?: {
    id: string;
    name: string;
    price: number;
    duration: number;
  };
}

export class AvailableSlotDto {
  @ApiProperty({ description: '可预约时段开始时间' })
  startTime: string;

  @ApiProperty({ description: '可预约时段结束时间' })
  endTime: string;

  @ApiProperty({ description: '是否可用' })
  isAvailable: boolean;
}
