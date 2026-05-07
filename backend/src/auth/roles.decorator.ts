import { SetMetadata } from '@nestjs/common';
import { Role } from '@prisma/client';

/**
 * 角色控制元数据键
 */
export const ROLES_KEY = 'roles';

/**
 * 角色装饰器
 * 用于标记路由处理程序所需的用户角色
 * @param roles - 允许访问的角色列表
 * @example
 * @Roles(Role.ADMIN, Role.BOSS)
 */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
