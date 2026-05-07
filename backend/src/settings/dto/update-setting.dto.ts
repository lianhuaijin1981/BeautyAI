import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateSettingDto {
  @ApiPropertyOptional({ description: '设置值（JSON格式）' })
  @IsOptional()
  value?: any;

  @ApiPropertyOptional({ description: '设置分组' })
  @IsOptional()
  @IsString()
  group?: string;

  @ApiPropertyOptional({ description: '设置描述' })
  @IsOptional()
  @IsString()
  desc?: string;
}
