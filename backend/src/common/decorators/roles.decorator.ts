import { SetMetadata } from '@nestjs/common';

export type UserRole = 'ADMIN' | 'BOSS' | 'MANAGER' | 'BEAUTICIAN' | 'CLIENT';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
