import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDecimal, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { PayrollStatus } from '@prisma/client';

export class CreatePayrollDto {
  @ApiProperty({ description: '美容师ID' })
  @IsString()
  @IsNotEmpty()
  beauticianId: string;

  @ApiProperty({ description: '工资周期(YYYY-MM)', example: '2024-01' })
  @IsString()
  @IsNotEmpty()
  period: string;

  @ApiProperty({ description: '基本工资' })
  @IsNumber()
  baseSalary: number;

  @ApiPropertyOptional({ description: '绩效工资', default: 0 })
  @IsOptional()
  @IsNumber()
  performancePay?: number;

  @ApiPropertyOptional({ description: '提成', default: 0 })
  @IsOptional()
  @IsNumber()
  commission?: number;

  @ApiPropertyOptional({ description: '奖金', default: 0 })
  @IsOptional()
  @IsNumber()
  bonus?: number;

  @ApiPropertyOptional({ description: '扣款', default: 0 })
  @IsOptional()
  @IsNumber()
  deductions?: number;
}
