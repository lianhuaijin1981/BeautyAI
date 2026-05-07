import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsInt, IsOptional, IsString } from 'class-validator';
import { PayrollStatus } from '@prisma/client';

export class QueryPayrollDto {
  @ApiPropertyOptional({ description: '美容师ID' })
  @IsOptional()
  @IsString()
  beauticianId?: string;

  @ApiPropertyOptional({ description: '工资周期(YYYY-MM)', example: '2024-01' })
  @IsOptional()
  @IsString()
  period?: string;

  @ApiPropertyOptional({ description: '状态', enum: PayrollStatus })
  @IsOptional()
  @IsEnum(PayrollStatus)
  status?: PayrollStatus;

  @ApiPropertyOptional({ description: '页码', default: 1 })
  @IsOptional()
  @IsInt()
  page?: number;

  @ApiPropertyOptional({ description: '每页数量', default: 20 })
  @IsOptional()
  @IsInt()
  pageSize?: number;
}

export class CalculatePayrollDto {
  @ApiPropertyOptional({ description: '美容师ID，为空则计算全部' })
  @IsOptional()
  @IsString()
  beauticianId?: string;

  @ApiPropertyOptional({ description: '工资周期(YYYY-MM)，为空则计算上一月' })
  @IsOptional()
  @IsString()
  period?: string;
}
