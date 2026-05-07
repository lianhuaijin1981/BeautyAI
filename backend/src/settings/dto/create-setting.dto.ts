import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsJSON, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateSettingDto {
  @ApiProperty({ description: '设置键（唯一标识）', example: 'work_start_time' })
  @IsString()
  @IsNotEmpty()
  key: string;

  @ApiProperty({ description: '设置值（JSON格式）', example: '09:00' })
  @IsNotEmpty()
  value: any;

  @ApiPropertyOptional({ description: '设置分组', default: 'general' })
  @IsOptional()
  @IsString()
  group?: string;

  @ApiPropertyOptional({ description: '设置描述' })
  @IsOptional()
  @IsString()
  desc?: string;
}
