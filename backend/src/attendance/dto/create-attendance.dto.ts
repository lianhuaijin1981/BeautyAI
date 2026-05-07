import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { AttendanceStatus } from '@prisma/client';

export class LocationDto {
  @ApiProperty({ description: '纬度' })
  @IsNumber()
  lat: number;

  @ApiProperty({ description: '经度' })
  @IsNumber()
  lng: number;

  @ApiPropertyOptional({ description: '地址名称' })
  @IsOptional()
  @IsString()
  address?: string;
}

export class CreateAttendanceDto {
  @ApiProperty({ description: '美容师ID' })
  @IsString()
  @IsNotEmpty()
  beauticianId: string;

  @ApiProperty({ description: '考勤日期', example: '2024-01-15' })
  @IsDateString()
  date: string;

  @ApiPropertyOptional({ description: '上班打卡时间' })
  @IsOptional()
  @IsDateString()
  checkIn?: string;

  @ApiPropertyOptional({ description: '上班打卡位置', type: LocationDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => LocationDto)
  checkInLocation?: LocationDto;

  @ApiPropertyOptional({ description: '下班打卡时间' })
  @IsOptional()
  @IsDateString()
  checkOut?: string;

  @ApiPropertyOptional({ description: '下班打卡位置', type: LocationDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => LocationDto)
  checkOutLocation?: LocationDto;

  @ApiPropertyOptional({ description: '考勤状态', enum: AttendanceStatus, default: AttendanceStatus.NORMAL })
  @IsOptional()
  @IsEnum(AttendanceStatus)
  status?: AttendanceStatus;

  @ApiPropertyOptional({ description: '工时(小时)' })
  @IsOptional()
  @IsNumber()
  workHours?: number;
}
