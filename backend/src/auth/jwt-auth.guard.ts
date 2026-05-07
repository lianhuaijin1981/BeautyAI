import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * JWT 认证守卫
 * 基于 Passport 的 jwt 策略，验证请求中的 Bearer Token
 * 需要配合 @ApiBearerAuth() 装饰器在 Swagger 中使用
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    // 添加自定义的日志记录或验证逻辑
    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, info: any) {
    // 抛出异常（如果存在）
    if (err || !user) {
      throw err || new UnauthorizedException('访问令牌无效或已过期');
    }
    return user;
  }
}
