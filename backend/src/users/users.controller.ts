import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUsersDto } from './dto/query-users.dto';

/**
 * 用户管理控制器
 * 所有端点需要 JWT 认证 + ADMIN/BOSS 角色权限
 * 提供用户的增删改查管理功能
 */
@ApiTags('用户管理')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.BOSS)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * 获取用户列表
   * 支持分页、角色筛选和关键词搜索
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '获取用户列表',
    description: '支持分页、角色筛选和关键词搜索（手机号或姓名）',
  })
  @ApiResponse({ status: 200, description: '成功获取用户列表' })
  @ApiResponse({ status: 403, description: '权限不足' })
  async findAll(@Query() query: QueryUsersDto) {
    return this.usersService.findAll(query);
  }

  /**
   * 根据 ID 获取单个用户
   */
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '获取单个用户', description: '根据用户 ID 获取详细信息' })
  @ApiParam({ name: 'id', description: '用户 ID', type: 'string' })
  @ApiResponse({ status: 200, description: '成功获取用户信息' })
  @ApiResponse({ status: 404, description: '用户不存在' })
  @ApiResponse({ status: 403, description: '权限不足' })
  async findById(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.findById(id);
  }

  /**
   * 创建用户
   * 由管理员或老板直接创建用户账号
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: '创建用户',
    description: '管理员或老板直接创建用户账号，根据角色自动创建关联记录',
  })
  @ApiResponse({ status: 201, description: '用户创建成功' })
  @ApiResponse({ status: 409, description: '手机号已被使用' })
  @ApiResponse({ status: 403, description: '权限不足' })
  async create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  /**
   * 更新用户信息
   * 支持部分更新
   */
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '更新用户',
    description: '部分更新用户信息，未提供的字段将保持不变',
  })
  @ApiParam({ name: 'id', description: '用户 ID', type: 'string' })
  @ApiResponse({ status: 200, description: '用户更新成功' })
  @ApiResponse({ status: 404, description: '用户不存在' })
  @ApiResponse({ status: 403, description: '权限不足' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserDto,
  ) {
    return this.usersService.update(id, dto);
  }

  /**
   * 软删除用户
   * 将用户状态设为 INACTIVE，不真正删除数据
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '删除用户（软删除）',
    description: '将用户状态设为 INACTIVE，数据不会被真正删除',
  })
  @ApiParam({ name: 'id', description: '用户 ID', type: 'string' })
  @ApiResponse({ status: 200, description: '用户已禁用' })
  @ApiResponse({ status: 404, description: '用户不存在' })
  @ApiResponse({ status: 403, description: '权限不足' })
  async delete(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.delete(id);
  }
}
