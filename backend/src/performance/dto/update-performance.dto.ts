import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdatePerformanceDto {
  @ApiPropertyOptional({ description: '服务次数' })
  @IsOptional()
  @IsInt()
  serviceCount?: number;

  @ApiPropertyOptional({ description: '业绩金额' })
  @IsOptional()
  @IsNumber()
  revenue?: number;

  @ApiPropertyOptional({ description: '平均评分(1-5)' })
  @IsOptional()
  @IsNumber()
  avgRating?: number;

  @ApiPropertyOptional({ description: '绩效得分' })
  @IsOptional()
  @IsInt()
  score?: number;

  @ApiPropertyOptional({ description: '绩效等级(A/B/C/D)' })
  @IsOptional()
  @IsString()
  level?: string;

  @ApiPropertyOptional({ description: '详细数据JSON' })
  @IsOptional()
  details?: any;
}
