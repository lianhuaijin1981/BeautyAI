import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './jwt.strategy';
import { LocalStrategy } from './local.strategy';
import { RolesGuard } from './roles.guard';
import { UsersModule } from '../users/users.module';

/**
 * 认证模块
 * 整合 JWT、Passport、本地策略和角色守卫
 * 提供完整的用户认证和授权功能
 */
@Module({
  imports: [
    // 注册 Passport 模块，默认使用 JWT 策略
    PassportModule.register({ defaultStrategy: 'jwt' }),
    // 异步注册 JWT 模块，从环境变量读取配置
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        // JWT 签名密钥
        secret: configService.getOrThrow<string>('JWT_SECRET'),
        // Access Token 默认过期时间（15分钟）
        signOptions: {
          expiresIn: '15m',
        },
      }),
      inject: [ConfigService],
    }),
    // 导入用户模块以使用 UsersService
    UsersModule,
  ],
  // 注册认证相关服务
  providers: [
    AuthService, // 核心认证服务
    JwtStrategy, // JWT Token 验证策略
    LocalStrategy, // 本地用户名密码验证策略
    RolesGuard, // 角色权限守卫
  ],
  // 导出 AuthService 供其他模块使用
  exports: [AuthService],
  controllers: [AuthController],
})
export class AuthModule {}
