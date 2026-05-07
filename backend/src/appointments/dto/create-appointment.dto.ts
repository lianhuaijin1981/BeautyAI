import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateAppointmentDto {
  @ApiProperty({ description: '客户ID' })
  @IsString()
  @IsNotEmpty()
  clientId: string;

  @ApiProperty({ description: '美容师ID' })
  @IsString()
  @IsNotEmpty()
  beauticianId: string;

  @ApiProperty({ description: '服务项目ID' })
  @IsString()
  @IsNotEmpty()
  serviceId: string;

  @ApiProperty({ description: '预约日期' })
  @IsDateString()
  @IsNotEmpty()
  date: string;

  @ApiProperty({ description: '开始时间 (HH:mm)' })
  @IsString()
  @IsNotEmpty()
  startTime: string;

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  notes?: string;
}
