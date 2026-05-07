import { ApiProperty } from '@nestjs/swagger';

export class TokenResponseDto {
  @ApiProperty({ description: 'JWT Access Token' })
  accessToken: string;

  @ApiProperty({ description: 'JWT Refresh Token' })
  refreshToken: string;

  @ApiProperty({ description: 'Token 类型', example: 'Bearer' })
  tokenType: string;

  @ApiProperty({ description: 'Access Token 过期时间（秒）', example: 900 })
  expiresIn: number;

  @ApiProperty({ description: 'Refresh Token 过期时间（秒）', example: 604800 })
  refreshExpiresIn: number;
}
