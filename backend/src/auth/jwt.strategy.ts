import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../users/users.service';
import { Role } from '@prisma/client';

/**
 * JWT Payload 接口
 */
export interface JwtPayload {
  /** 用户ID */
  sub: string;
  /** 手机号 */
  phone: string;
  /** 用户角色 */
  role: Role;
}

/**
 * 经过认证的请求用户信息
 */
export interface AuthenticatedUser {
  id: string;
  phone: string;
  role: Role;
  status: string;
  client?: any;
  beautician?: any;
  admin?: any;
  boss?: any;
}

/**
 * JWT 策略
 * 验证并解析请求中的 JWT token，将用户信息附加到 request 对象
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      // 从 Authorization: Bearer <token> 请求头中提取 JWT
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      // 如果 token 过期，将抛出 401 Unauthorized 错误
      ignoreExpiration: false,
      // 使用配置的 JWT_SECRET 验证签名
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
    });
  }

  /**
   * 验证 JWT payload 并返回用户信息
   * @param payload - JWT 解码后的 payload
   * @returns 用户信息（附加到 request.user）
   */
  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    const user = await this.usersService.findById(payload.sub);

    if (!user) {
      throw new UnauthorizedException('用户不存在');
    }

    // 检查用户状态
    if (user.status === 'INACTIVE') {
      throw new UnauthorizedException('用户已被禁用');
    }

    if (user.status === 'SUSPENDED') {
      throw new UnauthorizedException('用户已被暂停');
    }

    // 排除 password 字段
    const { password, ...userWithoutPassword } = user;

    return userWithoutPassword as AuthenticatedUser;
  }
}
