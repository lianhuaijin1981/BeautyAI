import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDecimal, IsInt, IsJSON, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreatePerformanceDto {
  @ApiProperty({ description: '美容师ID' })
  @IsString()
  @IsNotEmpty()
  beauticianId: string;

  @ApiProperty({ description: '考核周期(YYYY-MM)', example: '2024-01' })
  @IsString()
  @IsNotEmpty()
  period: string;

  @ApiPropertyOptional({ description: '服务次数', default: 0 })
  @IsOptional()
  @IsInt()
  serviceCount?: number;

  @ApiPropertyOptional({ description: '业绩金额', default: 0 })
  @IsOptional()
  @IsNumber()
  revenue?: number;

  @ApiPropertyOptional({ description: '平均评分(1-5)', default: 5 })
  @IsOptional()
  @IsNumber()
  avgRating?: number;

  @ApiPropertyOptional({ description: '绩效得分', default: 100 })
  @IsOptional()
  @IsInt()
  score?: number;

  @ApiPropertyOptional({ description: '绩效等级(A/B/C/D)', default: 'A' })
  @IsOptional()
  @IsString()
  level?: string;

  @ApiPropertyOptional({ description: '详细数据JSON' })
  @IsOptional()
  details?: any;
}
