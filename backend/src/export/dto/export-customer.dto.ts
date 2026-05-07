import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsEnum } from 'class-validator';

export class ExportCustomerQueryDto {
  @ApiPropertyOptional({ description: '导出格式', enum: ['csv', 'excel'], default: 'excel' })
  @IsOptional()
  @IsEnum(['csv', 'excel'], { message: '格式必须是 csv 或 excel' })
  format?: 'csv' | 'excel' = 'excel';

  @ApiPropertyOptional({ description: '搜索关键词（姓名/电话）' })
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiPropertyOptional({ description: '按肤质筛选' })
  @IsOptional()
  @IsString()
  skinType?: string;

  @ApiPropertyOptional({ description: '按会员等级筛选' })
  @IsOptional()
  @IsString()
  memberLevel?: string;

  @ApiPropertyOptional({ description: '开始日期（注册时间）' })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiPropertyOptional({ description: '结束日期（注册时间）' })
  @IsOptional()
  @IsString()
  endDate?: string;
}
