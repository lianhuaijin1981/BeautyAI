import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { AttendanceStatus } from '@prisma/client';
import { LocationDto } from './create-attendance.dto';

export class UpdateAttendanceDto {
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

  @ApiPropertyOptional({ description: '考勤状态', enum: AttendanceStatus })
  @IsOptional()
  @IsEnum(AttendanceStatus)
  status?: AttendanceStatus;

  @ApiPropertyOptional({ description: '工时(小时)' })
  @IsOptional()
  @IsNumber()
  workHours?: number;
}
