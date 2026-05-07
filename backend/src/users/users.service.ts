import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, Role, Status } from '@prisma/client';
import { QueryUsersDto } from './dto/query-users.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcryptjs from 'bcryptjs';

/**
 * 用户服务
 * 处理所有与用户相关的数据库操作
 * 注意：返回的用户对象绝不包含 password 字段
 */
@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * 根据 ID 查找用户，包含关联的角色信息
   * @param id - 用户 ID
   * @returns 用户信息（不含 password）
   */
  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        client: true,
        beautician: true,
        admin: true,
        boss: true,
      },
    });

    if (user) {
      const { password, ...result } = user;
      return result;
    }

    return null;
  }

  /**
   * 根据手机号查找用户（用于认证）
   * 此方法包含 password 字段，仅供 AuthService 使用
   * @param phone - 手机号
   * @returns 完整用户信息（包含 password）
   */
  async findByPhoneWithPassword(phone: string) {
    return this.prisma.user.findUnique({
      where: { phone },
      include: {
        client: true,
        beautician: true,
        admin: true,
        boss: true,
      },
    });
  }

  /**
   * 根据手机号查找用户（不含 password）
   * @param phone - 手机号
   * @returns 用户信息（不含 password）
   */
  async findByPhone(phone: string) {
    const user = await this.prisma.user.findUnique({
      where: { phone },
      include: {
        client: true,
        beautician: true,
        admin: true,
        boss: true,
      },
    });

    if (user) {
      const { password, ...result } = user;
      return result;
    }

    return null;
  }

  /**
   * 查询用户列表，支持分页、角色筛选和关键词搜索
   * @param query - 查询参数
   * @returns 用户列表和分页信息
   */
  async findAll(query: QueryUsersDto) {
    const { role, status, search, page = 1, limit = 10 } = query;

    // 构建 where 条件
    const where: Prisma.UserWhereInput = {};

    if (role) {
      where.role = role;
    }

    if (status) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { phone: { contains: search } },
        { client: { name: { contains: search } } },
        { beautician: { name: { contains: search } } },
        { admin: { name: { contains: search } } },
        { boss: { name: { contains: search } } },
      ];
    }

    // 查询总数
    const total = await this.prisma.user.count({ where });

    // 查询用户列表
    const users = await this.prisma.user.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        client: true,
        beautician: true,
        admin: true,
        boss: true,
      },
    });

    // 排除 password 字段
    const sanitizedUsers = users.map((user) => {
      const { password, ...rest } = user;
      return rest;
    });

    return {
      data: sanitizedUsers,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * 创建用户（由管理员或老板调用）
   * 同时根据角色创建对应的角色记录
   * @param data - 创建用户数据
   * @returns 创建的用户信息（不含 password）
   */
  async create(data: CreateUserDto) {
    const { password, role, name, storeName, specialties, permissions, phone } =
      data;

    // 哈希密码
    const hashedPassword = await bcryptjs.hash(password, 12);

    // 构建角色关联数据
    const roleData = this.buildRoleRelation(role, {
      name,
      storeName,
      specialties,
      permissions,
    });

    // 创建用户及关联角色记录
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

    // 排除 password
    const { password: _, ...result } = user;
    return result;
  }

  /**
   * 更新用户信息
   * @param id - 用户 ID
   * @param data - 更新数据
   * @returns 更新后的用户信息
   */
  async update(id: string, data: UpdateUserDto) {
    // 检查用户是否存在
    const existingUser = await this.prisma.user.findUnique({ where: { id } });

    if (!existingUser) {
      throw new NotFoundException('用户不存在');
    }

    const { role, name, storeName, specialties, permissions, phone, status } =
      data;

    // 构建基础更新数据
    const updateData: Prisma.UserUpdateInput = {};

    if (phone) updateData.phone = phone;
    if (role) updateData.role = role;
    if (status) updateData.status = status;

    // 如果提供了 name，更新关联的角色记录
    if (name) {
      const targetRole = role || existingUser.role;
      const roleRelation = this.buildRoleRelationUpdate(targetRole, { name });
      Object.assign(updateData, roleRelation);
    }

    // 处理特定角色字段
    if (storeName && (role === Role.BOSS || existingUser.role === Role.BOSS)) {
      updateData.boss = {
        upsert: {
          create: { name: name || '', storeName },
          update: { storeName },
        },
      };
    }

    if (
      specialties &&
      (role === Role.BEAUTICIAN || existingUser.role === Role.BEAUTICIAN)
    ) {
      updateData.beautician = {
        upsert: {
          create: { name: name || '', specialties },
          update: { specialties },
        },
      };
    }

    if (
      permissions &&
      (role === Role.ADMIN || existingUser.role === Role.ADMIN)
    ) {
      updateData.admin = {
        upsert: {
          create: { name: name || '', permissions },
          update: { permissions },
        },
      };
    }

    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: updateData,
      include: {
        client: true,
        beautician: true,
        admin: true,
        boss: true,
      },
    });

    const { password, ...result } = updatedUser;
    return result;
  }

  /**
   * 软删除用户（将状态设为 INACTIVE）
   * @param id - 用户 ID
   */
  async delete(id: string) {
    // 检查用户是否存在
    const existingUser = await this.prisma.user.findUnique({ where: { id } });

    if (!existingUser) {
      throw new NotFoundException('用户不存在');
    }

    // 软删除：将状态设为 INACTIVE
    const user = await this.prisma.user.update({
      where: { id },
      data: { status: Status.INACTIVE },
      include: {
        client: true,
        beautician: true,
        admin: true,
        boss: true,
      },
    });

    const { password, ...result } = user;
    return result;
  }

  /**
   * 构建创建角色关联数据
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

  /**
   * 构建更新角色关联数据
   */
  private buildRoleRelationUpdate(
    role: Role,
    data: { name: string },
  ): Prisma.UserUpdateInput {
    switch (role) {
      case Role.CLIENT:
        return {
          client: {
            upsert: {
              create: { name: data.name },
              update: { name: data.name },
            },
          },
        };

      case Role.BEAUTICIAN:
        return {
          beautician: {
            upsert: {
              create: { name: data.name, specialties: [] },
              update: { name: data.name },
            },
          },
        };

      case Role.ADMIN:
        return {
          admin: {
            upsert: {
              create: { name: data.name, permissions: {} },
              update: { name: data.name },
            },
          },
        };

      case Role.BOSS:
        return {
          boss: {
            upsert: {
              create: { name: data.name, storeName: '' },
              update: { name: data.name },
            },
          },
        };

      default:
        return {};
    }
  }
}
