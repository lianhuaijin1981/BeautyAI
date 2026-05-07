import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * 本地认证守卫
 * 基于 Passport 的 local 策略，使用手机号 + 密码进行认证
 * 主要用于 @UseGuards(LocalAuthGuard) 装饰器
 * 
 * @example
 * @UseGuards(LocalAuthGuard)
 * @Post('login')
 * async login(@Request() req) {
 *   return req.user;
 * }
 */
@Injectable()
export class LocalAuthGuard extends AuthGuard('local') {}
