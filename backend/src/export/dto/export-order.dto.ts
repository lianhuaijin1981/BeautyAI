import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsEnum } from 'class-validator';

export class ExportOrderQueryDto {
  @ApiPropertyOptional({ description: '导出格式', enum: ['csv', 'excel'], default: 'excel' })
  @IsOptional()
  @IsEnum(['csv', 'excel'], { message: '格式必须是 csv 或 excel' })
  format?: 'csv' | 'excel' = 'excel';

  @ApiPropertyOptional({ description: '按状态筛选' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: '客户ID' })
  @IsOptional()
  @IsString()
  clientId?: string;

  @ApiPropertyOptional({ description: '开始日期' })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiPropertyOptional({ description: '结束日期' })
  @IsOptional()
  @IsString()
  endDate?: string;
}
