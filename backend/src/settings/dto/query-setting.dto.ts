import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class QuerySettingDto {
  @ApiPropertyOptional({ description: '设置分组' })
  @IsOptional()
  @IsString()
  group?: string;

  @ApiPropertyOptional({ description: '搜索关键词' })
  @IsOptional()
  @IsString()
  keyword?: string;
}

export class BatchUpdateSettingDto {
  @ApiPropertyOptional({ description: '批量设置项，key-value对象' })
  @IsOptional()
  settings?: Record<string, any>;
}
