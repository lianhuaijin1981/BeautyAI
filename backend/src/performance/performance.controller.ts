import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiParam } from '@nestjs/swagger';
import { PerformanceService } from './performance.service';
import { CreatePerformanceDto } from './dto/create-performance.dto';
import { UpdatePerformanceDto } from './dto/update-performance.dto';
import { QueryPerformanceDto, CalculatePerformanceDto } from './dto/query-performance.dto';
import {
  PerformanceResponseDto,
  PerformanceListResponseDto,
  PerformanceRankingResponseDto,
  PerformanceHistoryResponseDto,
} from './dto/performance.response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('绩效管理')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('performance')
export class PerformanceController {
  constructor(private readonly performanceService: PerformanceService) {}

  @Get()
  @ApiOperation({ summary: '绩效列表（按 beauticianId, period 筛选）' })
  async findAll(@Query() query: QueryPerformanceDto): Promise<PerformanceListResponseDto> {
    return this.performanceService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '绩效详情' })
  @ApiParam({ name: 'id', description: '绩效记录ID' })
  async findOne(@Param('id') id: string): Promise<PerformanceResponseDto> {
    return this.performanceService.findOne(id);
  }

  @Post()
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '创建绩效记录' })
  async create(@Body() dto: CreatePerformanceDto): Promise<PerformanceResponseDto> {
    return this.performanceService.create(dto);
  }

  @Post('calculate')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '自动核算绩效（根据 serviceCount, revenue, rating 计算 score）' })
  async calculate(@Body() dto: CalculatePerformanceDto): Promise<{ count: number; records: PerformanceResponseDto[] }> {
    return this.performanceService.calculate(dto);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '手动调整绩效' })
  async update(@Param('id') id: string, @Body() dto: UpdatePerformanceDto): Promise<PerformanceResponseDto> {
    return this.performanceService.update(id, dto);
  }

  @Get('beautician/:beauticianId/history')
  @ApiOperation({ summary: '历史绩效' })
  @ApiParam({ name: 'beauticianId', description: '美容师ID' })
  async getHistory(@Param('beauticianId') beauticianId: string): Promise<PerformanceHistoryResponseDto> {
    return this.performanceService.getHistory(beauticianId);
  }

  @Get('ranking/list')
  @ApiOperation({ summary: '绩效排名' })
  async getRanking(@Query('period') period?: string): Promise<PerformanceRankingResponseDto> {
    return this.performanceService.getRanking(period);
  }
}
