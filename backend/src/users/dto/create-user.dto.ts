import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsEnum,
  IsOptional,
  Length,
  MinLength,
  MaxLength,
  IsObject,
} from 'class-validator';
import { Role } from '@prisma/client';

/**
 * 创建用户 DTO
 * 由管理员或老板直接创建用户时使用
 */
export class CreateUserDto {
  @ApiProperty({ description: '手机号', example: '13800138000' })
  @IsString()
  @Length(11, 11, { message: '手机号必须为11位数字' })
  phone: string;

  @ApiProperty({ description: '初始密码', example: 'password123' })
  @IsString()
  @MinLength(6, { message: '密码长度不能少于6位' })
  @MaxLength(128, { message: '密码长度不能超过128位' })
  password: string;

  @ApiProperty({
    description: '用户角色',
    enum: Role,
    example: Role.CLIENT,
  })
  @IsEnum(Role, { message: '无效的用户角色' })
  role: Role;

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
