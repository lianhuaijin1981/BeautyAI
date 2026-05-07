import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';

export enum AnalyticsTimeRange {
  TODAY = 'today',
  WEEK = 'week',
  MONTH = 'month',
  QUARTER = 'quarter',
  YEAR = 'year',
}

export enum AnalyticsGroupBy {
  DAY = 'day',
  WEEK = 'week',
  MONTH = 'month',
}

export class QueryAnalyticsDto {
  @ApiPropertyOptional({ description: '时间范围', enum: AnalyticsTimeRange, default: AnalyticsTimeRange.MONTH })
  @IsOptional()
  @IsEnum(AnalyticsTimeRange)
  range?: AnalyticsTimeRange;

  @ApiPropertyOptional({ description: '开始日期', example: '2024-01-01' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: '结束日期', example: '2024-01-31' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ description: '美容师ID' })
  @IsOptional()
  @IsString()
  beauticianId?: string;

  @ApiPropertyOptional({ description: '服务项目ID' })
  @IsOptional()
  @IsString()
  serviceId?: string;

  @ApiPropertyOptional({ description: '分组方式', enum: AnalyticsGroupBy, default: AnalyticsGroupBy.DAY })
  @IsOptional()
  @IsEnum(AnalyticsGroupBy)
  groupBy?: AnalyticsGroupBy;
}

export class ExportAnalyticsDto extends QueryAnalyticsDto {
  @ApiPropertyOptional({ description: '导出格式', default: 'csv' })
  @IsOptional()
  @IsString()
  format?: string;
}
