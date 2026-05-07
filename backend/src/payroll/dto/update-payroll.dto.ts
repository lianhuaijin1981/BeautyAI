import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdatePayrollDto {
  @ApiPropertyOptional({ description: '基本工资' })
  @IsOptional()
  @IsNumber()
  baseSalary?: number;

  @ApiPropertyOptional({ description: '绩效工资' })
  @IsOptional()
  @IsNumber()
  performancePay?: number;

  @ApiPropertyOptional({ description: '提成' })
  @IsOptional()
  @IsNumber()
  commission?: number;

  @ApiPropertyOptional({ description: '奖金' })
  @IsOptional()
  @IsNumber()
  bonus?: number;

  @ApiPropertyOptional({ description: '扣款' })
  @IsOptional()
  @IsNumber()
  deductions?: number;
}
