import {
  Controller,
  Post,
  Get,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { LocalAuthGuard } from './local-auth.guard';
import { AuthenticatedUser } from './jwt.strategy';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { TokenResponseDto } from './dto/token.response.dto';

/**
 * 扩展的 Request 类型，包含认证用户信息
 */
interface RequestWithUser extends Request {
  user: AuthenticatedUser;
}

/**
 * 认证控制器
 * 处理用户注册、登录、Token 刷新、注销和密码修改等认证相关请求
 */
@ApiTags('认证管理')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * 用户注册
   * 支持 CLIENT、BEAUTICIAN、ADMIN、BOSS 四种角色
   * 根据角色自动创建对应的角色记录
   */
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: '用户注册', description: '支持四种角色注册：CLIENT(客户)、BEAUTICIAN(美容师)、ADMIN(管理员)、BOSS(老板)' })
  @ApiResponse({ status: 201, description: '注册成功，返回 JWT tokens', type: TokenResponseDto })
  @ApiResponse({ status: 409, description: '手机号已被注册' })
  async register(@Body() dto: RegisterDto): Promise<TokenResponseDto> {
    return this.authService.register(dto);
  }

  /**
   * 用户登录
   * 使用手机号 + 密码进行认证
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '用户登录', description: '使用手机号和密码获取 JWT tokens' })
  @ApiResponse({ status: 200, description: '登录成功', type: TokenResponseDto })
  @ApiResponse({ status: 401, description: '手机号或密码错误' })
  async login(@Body() dto: LoginDto): Promise<TokenResponseDto> {
    return this.authService.login(dto.phone, dto.password);
  }

  /**
   * 刷新 Token
   * 使用 refresh token 获取新的 access token + refresh token
   * 旧的 refresh token 会被作废（一次性使用）
   */
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '刷新 Token', description: '使用 refresh token 获取新的 token pair，旧 refresh token 将失效' })
  @ApiResponse({ status: 200, description: '刷新成功', type: TokenResponseDto })
  @ApiResponse({ status: 401, description: 'Refresh token 无效或已过期' })
  async refreshToken(
    @Body() dto: RefreshTokenDto,
  ): Promise<TokenResponseDto> {
    return this.authService.refreshToken(dto.refreshToken);
  }

  /**
   * 用户注销
   * 删除 refresh token，使其无法再被使用
   */
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '用户注销', description: '使当前 refresh token 失效' })
  @ApiResponse({ status: 200, description: '注销成功' })
  @ApiResponse({ status: 401, description: '未授权' })
  async logout(@Body() dto: RefreshTokenDto): Promise<{ message: string }> {
    await this.authService.logout(dto.refreshToken);
    return { message: '注销成功' };
  }

  /**
   * 修改密码
   * 需要验证旧密码，修改后所有已登录设备将被登出
   */
  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: '修改密码',
    description: '验证旧密码后修改为新密码，修改后所有设备需重新登录',
  })
  @ApiResponse({ status: 200, description: '密码修改成功' })
  @ApiResponse({ status: 400, description: '旧密码不正确或新密码不符合要求' })
  @ApiResponse({ status: 401, description: '未授权' })
  async changePassword(
    @Body() dto: ChangePasswordDto,
    @Request() req: RequestWithUser,
  ): Promise<{ message: string }> {
    await this.authService.changePassword(
      req.user.id,
      dto.oldPassword,
      dto.newPassword,
    );
    return { message: '密码修改成功，请使用新密码重新登录' };
  }

  /**
   * 获取当前登录用户信息
   * 从 JWT token 中提取用户 ID 并查询完整信息
   */
  @Get('me')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取当前用户信息', description: '返回当前登录用户的完整信息，包括关联的角色数据' })
  @ApiResponse({ status: 200, description: '返回用户信息' })
  @ApiResponse({ status: 401, description: '未授权' })
  async getCurrentUser(@Request() req: RequestWithUser) {
    return {
      user: req.user,
    };
  }
}
