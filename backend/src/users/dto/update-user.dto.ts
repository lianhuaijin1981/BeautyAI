import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsEnum,
  IsOptional,
  Length,
  MinLength,
  MaxLength,
  IsObject,
} from 'class-validator';
import { Status, Role } from '@prisma/client';

/**
 * 更新用户 DTO
 * 所有字段均为可选，允许部分更新
 */
export class UpdateUserDto {
  @ApiPropertyOptional({ description: '手机号', example: '13800138000' })
  @IsString()
  @IsOptional()
  @Length(11, 11, { message: '手机号必须为11位数字' })
  phone?: string;

  @ApiPropertyOptional({ description: '用户角色', enum: Role })
  @IsEnum(Role)
  @IsOptional()
  role?: Role;

  @ApiPropertyOptional({ description: '用户状态', enum: Status })
  @IsEnum(Status)
  @IsOptional()
  status?: Status;

  @ApiPropertyOptional({ description: '用户姓名', example: '张三' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ description: '店铺名称（仅 BOSS 角色）', example: '美丽美容院' })
  @IsString()
  @IsOptional()
  storeName?: string;

  @ApiPropertyOptional({ description: '专业特长（仅 BEAUTICIAN 角色）', example: ['护肤', '美甲'] })
  @IsString({ each: true })
  @IsOptional()
  specialties?: string[];

  @ApiPropertyOptional({ description: '管理员权限（仅 ADMIN 角色）', example: { users: true, orders: true } })
  @IsObject()
  @IsOptional()
  permissions?: Record<string, boolean>;
}
