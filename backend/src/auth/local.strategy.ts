import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';
import { AuthService } from './auth.service';
import { AuthenticatedUser } from './jwt.strategy';

/**
 * 本地认证策略
 * 使用手机号 + 密码进行认证
 * 供 @UseGuards(AuthGuard('local')) 使用
 */
@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly authService: AuthService) {
    // 配置策略：使用 phone 作为用户名字段
    super({
      usernameField: 'phone',
      passwordField: 'password',
    });
  }

  /**
   * 验证用户凭据
   * @param phone - 手机号
   * @param password - 密码
   * @returns 用户信息（附加到 request.user）
   */
  async validate(phone: string, password: string): Promise<AuthenticatedUser> {
    const user = await this.authService.validateUser(phone, password);

    if (!user) {
      throw new UnauthorizedException('手机号或密码错误');
    }

    return user;
  }
}
