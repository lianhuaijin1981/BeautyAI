import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiParam } from '@nestjs/swagger';
import { SettingsService } from './settings.service';
import { CreateSettingDto } from './dto/create-setting.dto';
import { UpdateSettingDto } from './dto/update-setting.dto';
import { QuerySettingDto, BatchUpdateSettingDto } from './dto/query-setting.dto';
import {
  SettingResponseDto,
  SettingListResponseDto,
  BatchUpdateResponseDto,
} from './dto/setting.response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('系统设置')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  @ApiOperation({ summary: '获取所有设置（按 group 分组）' })
  async findAll(@Query() query: QuerySettingDto): Promise<SettingListResponseDto> {
    return this.settingsService.findAll(query);
  }

  @Get(':key')
  @ApiOperation({ summary: '获取单个设置' })
  @ApiParam({ name: 'key', description: '设置键名' })
  async findOne(@Param('key') key: string): Promise<SettingResponseDto> {
    return this.settingsService.findOne(key);
  }

  @Post()
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '创建设置' })
  async create(@Body() dto: CreateSettingDto): Promise<SettingResponseDto> {
    return this.settingsService.create(dto);
  }

  @Put(':key')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '更新设置' })
  @ApiParam({ name: 'key', description: '设置键名' })
  async update(@Param('key') key: string, @Body() dto: UpdateSettingDto): Promise<SettingResponseDto> {
    return this.settingsService.update(key, dto);
  }

  @Delete(':key')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '删除设置' })
  @ApiParam({ name: 'key', description: '设置键名' })
  async remove(@Param('key') key: string): Promise<{ success: boolean }> {
    return this.settingsService.remove(key);
  }

  @Post('batch')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '批量更新设置' })
  async batchUpdate(@Body() dto: BatchUpdateSettingDto): Promise<BatchUpdateResponseDto> {
    return this.settingsService.batchUpdate(dto);
  }

  @Post('init-defaults')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '初始化默认设置' })
  async initDefaults(): Promise<{ count: number }> {
    return this.settingsService.initDefaultSettings();
  }
}
