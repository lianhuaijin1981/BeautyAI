import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';
import { Role, Prisma } from '@prisma/client';
import * as bcryptjs from 'bcryptjs';
import { RegisterDto } from './dto/register.dto';
import { TokenResponseDto } from './dto/token.response.dto';
import { AuthenticatedUser } from './jwt.strategy';

/**
 * 认证服务
 * 处理用户注册、登录、token 刷新和密码管理等核心认证逻辑
 */
@Injectable()
export class AuthService {
  /** Access Token 过期时间（秒）：15分钟 */
  private readonly ACCESS_TOKEN_EXPIRY = 15 * 60; // 900 秒
  /** Refresh Token 过期时间（秒）：7天 */
  private readonly REFRESH_TOKEN_EXPIRY = 7 * 24 * 60 * 60; // 604800 秒
  /** bcrypt 加密盐轮数 */
  private readonly SALT_ROUNDS = 12;

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
    private readonly usersService: UsersService,
  ) {}

  /**
   * 用户注册
   * 检查手机号唯一性 → 哈希密码 → 创建用户及对应角色记录 → 生成 JWT tokens
   */
  async register(dto: RegisterDto): Promise<TokenResponseDto> {
    const { phone, password, role, name, storeName, specialties, permissions } =
      dto;

    // 1. 检查手机号是否已存在
    const existingUser = await this.usersService.findByPhone(phone);
    if (existingUser) {
      throw new ConflictException('该手机号已被注册');
    }

    // 2. 使用 bcryptjs 哈希密码
    const hashedPassword = await bcryptjs.hash(password, this.SALT_ROUNDS);

    // 3. 构建角色关联数据
    const roleData = this.buildRoleRelation(role, {
      name,
      storeName,
      specialties,
      permissions,
    });

    // 4. 创建用户及对应角色记录（事务性操作）
    const user = await this.prisma.user.create({
      data: {
        phone,
        password: hashedPassword,
        role,
        ...roleData,
      },
      include: {
        client: true,
        beautician: true,
        admin: true,
        boss: true,
      },
    });

    // 5. 生成 JWT tokens
    return this.generateTokens(user);
  }

  /**
   * 用户登录
   * 验证手机号密码 → 更新 lastLoginAt → 生成 tokens
   */
  async login(phone: string, password: string): Promise<TokenResponseDto> {
    // 1. 验证用户凭据
    const user = await this.validateUser(phone, password);
    if (!user) {
      throw new UnauthorizedException('手机号或密码错误');
    }

    // 2. 检查用户状态
    if (user.status === 'INACTIVE') {
      throw new UnauthorizedException('账号已被禁用，请联系管理员');
    }
    if (user.status === 'SUSPENDED') {
      throw new UnauthorizedException('账号已被暂停，请联系管理员');
    }

    // 3. 更新最后登录时间（异步，不阻塞 token 生成）
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // 4. 重新获取完整用户数据以包含关联记录
    const fullUser = await this.usersService.findById(user.id);

    // 5. 生成 tokens
    return this.generateTokens(fullUser!);
  }

  /**
   * 刷新 Token
   * 验证 refresh token → 查找数据库记录 → 验证过期时间 → 生成新 token pair → 删除旧 token
   */
  async refreshToken(refreshToken: string): Promise<TokenResponseDto> {
    try {
      // 1. 验证 refresh token 的签名
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
      });

      // 2. 在数据库中查找该 refresh token 记录
      const tokenRecord = await this.prisma.refreshToken.findUnique({
        where: { token: refreshToken },
        include: { user: true },
      });

      if (!tokenRecord) {
        throw new UnauthorizedException('Refresh token 无效');
      }

      // 3. 检查 token 是否已过期
      if (new Date() > tokenRecord.expiresAt) {
        // 删除过期的 token 记录
        await this.prisma.refreshToken.delete({
          where: { id: tokenRecord.id },
        });
        throw new UnauthorizedException('Refresh token 已过期，请重新登录');
      }

      // 4. 检查用户状态
      if (tokenRecord.user.status === 'INACTIVE') {
        throw new UnauthorizedException('账号已被禁用');
      }

      // 5. 获取完整用户信息
      const fullUser = await this.usersService.findById(tokenRecord.userId);

      // 6. 生成新的 token pair
      const tokens = await this.generateTokens(fullUser!);

      // 7. 删除旧的 refresh token 记录（一次性使用）
      await this.prisma.refreshToken.delete({
        where: { id: tokenRecord.id },
      });

      return tokens;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Refresh token 无效或已过期');
    }
  }

  /**
   * 用户注销
   * 删除指定的 refresh token 记录
   */
  async logout(refreshToken: string): Promise<void> {
    // 尝试查找并删除 token 记录
    const tokenRecord = await this.prisma.refreshToken.findUnique({
      where: { token: refreshToken },
    });

    if (tokenRecord) {
      await this.prisma.refreshToken.delete({
        where: { id: tokenRecord.id },
      });
    }

    // 无论 token 是否存在，都返回成功（幂等操作）
  }

  /**
   * 验证用户凭据（供 LocalStrategy 使用）
   * @param phone - 手机号
   * @param password - 明文密码
   * @returns 认证通过的用户信息（不含 password）
   */
  async validateUser(
    phone: string,
    password: string,
  ): Promise<AuthenticatedUser | null> {
    // 1. 根据手机号查找用户（包含 password 字段）
    const user =
      await this.usersService.findByPhoneWithPassword(phone);

    if (!user) {
      return null;
    }

    // 2. 使用 bcryptjs 比较密码
    const isPasswordValid = await bcryptjs.compare(password, user.password);

    if (!isPasswordValid) {
      return null;
    }

    // 3. 排除 password 字段后返回
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword as unknown as AuthenticatedUser;
  }

  /**
   * 修改密码
   * @param userId - 用户 ID
   * @param oldPassword - 旧密码
   * @param newPassword - 新密码
   */
  async changePassword(
    userId: string,
    oldPassword: string,
    newPassword: string,
  ): Promise<void> {
    // 1. 查找用户（包含 password 字段）
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    // 2. 验证旧密码
    const isOldPasswordValid = await bcryptjs.compare(
      oldPassword,
      user.password,
    );

    if (!isOldPasswordValid) {
      throw new BadRequestException('旧密码不正确');
    }

    // 3. 确保新密码与旧密码不同
    const isSamePassword = await bcryptjs.compare(newPassword, user.password);
    if (isSamePassword) {
      throw new BadRequestException('新密码不能与旧密码相同');
    }

    // 4. 哈希新密码
    const hashedNewPassword = await bcryptjs.hash(
      newPassword,
      this.SALT_ROUNDS,
    );

    // 5. 更新密码
    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hashedNewPassword },
    });

    // 6. 删除该用户的所有 refresh token（强制重新登录）
    await this.prisma.refreshToken.deleteMany({
      where: { userId },
    });
  }

  /**
   * 生成 JWT Token Pair（access token + refresh token）
   * @param user - 用户信息
   * @returns TokenResponseDto
   */
  async generateTokens(user: {
    id: string;
    phone: string;
    role: Role;
    client?: any;
    beautician?: any;
    admin?: any;
    boss?: any;
  }): Promise<TokenResponseDto> {
    // 1. 构建 JWT payload
    const payload = {
      sub: user.id,
      phone: user.phone,
      role: user.role,
    };

    // 2. 生成 Access Token（短期有效）
    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.getOrThrow<string>('JWT_SECRET'),
      expiresIn: this.ACCESS_TOKEN_EXPIRY,
    });

    // 3. 生成 Refresh Token（长期有效）
    const refreshToken = this.jwtService.sign(
      { sub: user.id },
      {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
        expiresIn: this.REFRESH_TOKEN_EXPIRY,
      },
    );

    // 4. 将 Refresh Token 存入数据库
    await this.prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + this.REFRESH_TOKEN_EXPIRY * 1000),
      },
    });

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: this.ACCESS_TOKEN_EXPIRY,
      refreshExpiresIn: this.REFRESH_TOKEN_EXPIRY,
    };
  }

  /**
   * 构建创建角色关联数据
   * 根据角色类型自动创建对应的 Client/Beautician/Admin/Boss 记录
   */
  private buildRoleRelation(
    role: Role,
    data: {
      name?: string;
      storeName?: string;
      specialties?: string[];
      permissions?: Record<string, boolean>;
    },
  ): Prisma.UserCreateInput {
    const { name, storeName, specialties, permissions } = data;

    switch (role) {
      case Role.CLIENT:
        return {
          client: {
            create: {
              name: name || '未命名客户',
            },
          },
        } as unknown as Prisma.UserCreateInput;

      case Role.BEAUTICIAN:
        return {
          beautician: {
            create: {
              name: name || '未命名美容师',
              specialties: specialties || [],
            },
          },
        } as unknown as Prisma.UserCreateInput;

      case Role.ADMIN:
        return {
          admin: {
            create: {
              name: name || '未命名管理员',
              permissions: permissions || {},
            },
          },
        } as unknown as Prisma.UserCreateInput;

      case Role.BOSS:
        return {
          boss: {
            create: {
              name: name || '未命名老板',
              storeName: storeName || '',
            },
          },
        } as unknown as Prisma.UserCreateInput;

      default:
        return {} as Prisma.UserCreateInput;
    }
  }
}
