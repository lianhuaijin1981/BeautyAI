import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString } from 'class-validator';

export class QueryPerformanceDto {
  @ApiPropertyOptional({ description: '美容师ID' })
  @IsOptional()
  @IsString()
  beauticianId?: string;

  @ApiPropertyOptional({ description: '考核周期(YYYY-MM)', example: '2024-01' })
  @IsOptional()
  @IsString()
  period?: string;

  @ApiPropertyOptional({ description: '绩效等级(A/B/C/D)' })
  @IsOptional()
  @IsString()
  level?: string;

  @ApiPropertyOptional({ description: '页码', default: 1 })
  @IsOptional()
  @IsInt()
  page?: number;

  @ApiPropertyOptional({ description: '每页数量', default: 20 })
  @IsOptional()
  @IsInt()
  pageSize?: number;
}

export class CalculatePerformanceDto {
  @ApiPropertyOptional({ description: '美容师ID，为空则计算全部' })
  @IsOptional()
  @IsString()
  beauticianId?: string;

  @ApiPropertyOptional({ description: '考核周期(YYYY-MM)，为空则计算上一月' })
  @IsOptional()
  @IsString()
  period?: string;
}
