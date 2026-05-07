import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength, MaxLength } from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty({ description: '旧密码', example: 'oldPassword123' })
  @IsString()
  oldPassword: string;

  @ApiProperty({ description: '新密码', example: 'newPassword456' })
  @IsString()
  @MinLength(6, { message: '新密码长度不能少于6位' })
  @MaxLength(128, { message: '新密码长度不能超过128位' })
  newPassword: string;
}
