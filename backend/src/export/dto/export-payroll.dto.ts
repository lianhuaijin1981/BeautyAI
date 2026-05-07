import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum } from 'class-validator';

export class ExportPayrollQueryDto {
  @ApiProperty({ description: '工资月份 (YYYY-MM)', example: '2024-01' })
  @IsString()
  period: string;

  @ApiPropertyOptional({ description: '导出格式', enum: ['csv', 'excel'], default: 'excel' })
  @IsOptional()
  @IsEnum(['csv', 'excel'], { message: '格式必须是 csv 或 excel' })
  format?: 'csv' | 'excel' = 'excel';

  @ApiPropertyOptional({ description: '美容师ID' })
  @IsOptional()
  @IsString()
  beauticianId?: string;
}
