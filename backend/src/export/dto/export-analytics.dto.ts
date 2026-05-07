import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum } from 'class-validator';

export class ExportAnalyticsQueryDto {
  @ApiProperty({
    description: '分析类型',
    enum: ['revenue', 'customers', 'services', 'appointments', 'employees'],
    example: 'revenue',
  })
  @IsEnum(['revenue', 'customers', 'services', 'appointments', 'employees'], {
    message: '无效的分析类型',
  })
  type: string;

  @ApiPropertyOptional({ description: '开始日期', example: '2024-01-01' })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiPropertyOptional({ description: '结束日期', example: '2024-12-31' })
  @IsOptional()
  @IsString()
  endDate?: string;

  @ApiPropertyOptional({ description: '导出格式', enum: ['csv', 'excel'], default: 'excel' })
  @IsOptional()
  @IsEnum(['csv', 'excel'], { message: '格式必须是 csv 或 excel' })
  format?: 'csv' | 'excel' = 'excel';
}
