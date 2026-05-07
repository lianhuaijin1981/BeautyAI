import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsDateString, IsNotEmpty, IsString } from 'class-validator';

export class CreateScheduleDto {
  @ApiProperty({ description: '日期' })
  @IsDateString()
  @IsNotEmpty()
  date: string;

  @ApiProperty({ description: '开始时间 (HH:mm)' })
  @IsString()
  @IsNotEmpty()
  startTime: string;

  @ApiProperty({ description: '结束时间 (HH:mm)' })
  @IsString()
  @IsNotEmpty()
  endTime: string;

  @ApiProperty({ description: '是否可预约', default: true })
  @IsBoolean()
  isAvailable?: boolean = true;

  @ApiProperty({ description: '是否休息', default: false })
  @IsBoolean()
  isRest?: boolean = false;
}

export class BatchCreateScheduleDto {
  @ApiProperty({ description: '排班列表', type: [CreateScheduleDto] })
  schedules: CreateScheduleDto[];
}
