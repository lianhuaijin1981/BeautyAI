import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { BeauticiansService } from './beauticians.service';
import { CreateBeauticianDto } from './dto/create-beautician.dto';
import { UpdateBeauticianDto } from './dto/update-beautician.dto';
import { QueryBeauticianDto } from './dto/query-beautician.dto';
import { BatchCreateScheduleDto } from './dto/create-schedule.dto';
import { UpdateScheduleDto } from './dto/update-schedule.dto';
import {
  BeauticianDetailResponseDto,
  BeauticianResponseDto,
} from './dto/beautician-response.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@ApiTags('美容师管理')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('beauticians')
export class BeauticiansController {
  constructor(private readonly beauticiansService: BeauticiansService) {}

  @Get()
  @ApiOperation({ summary: '美容师列表（支持按 specialty 筛选、排序）' })
  @ApiResponse({ status: 200, description: '成功', type: BeauticianResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER')
  async findAll(@Query() query: QueryBeauticianDto) {
    return this.beauticiansService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '美容师详情（含排班、评价统计）' })
  @ApiResponse({ status: 200, description: '成功', type: BeauticianDetailResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER')
  async findOne(@Param('id') id: string) {
    return this.beauticiansService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: '创建美容师' })
  @ApiResponse({ status: 201, description: '创建成功', type: BeauticianResponseDto })
  @Roles('ADMIN', 'BOSS')
  async create(@Body() dto: CreateBeauticianDto) {
    return this.beauticiansService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新美容师' })
  @ApiResponse({ status: 200, description: '更新成功', type: BeauticianResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER')
  async update(@Param('id') id: string, @Body() dto: UpdateBeauticianDto) {
    return this.beauticiansService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除美容师' })
  @ApiResponse({ status: 200, description: '删除成功' })
  @Roles('ADMIN', 'BOSS')
  async remove(@Param('id') id: string) {
    return this.beauticiansService.remove(id);
  }

  // ========== 排班接口 ==========

  @Get(':id/schedules')
  @ApiOperation({ summary: '查询排班（date range）' })
  @Roles('ADMIN', 'BOSS', 'MANAGER', 'BEAUTICIAN')
  async getSchedules(
    @Param('id') id: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.beauticiansService.getSchedules(id, startDate, endDate);
  }

  @Post(':id/schedules')
  @ApiOperation({ summary: '批量设置排班' })
  @Roles('ADMIN', 'BOSS', 'MANAGER')
  async batchCreateSchedules(
    @Param('id') id: string,
    @Body() dto: BatchCreateScheduleDto,
  ) {
    return this.beauticiansService.batchCreateSchedules(id, dto);
  }

  @Patch(':id/schedules/:scheduleId')
  @ApiOperation({ summary: '修改排班' })
  @Roles('ADMIN', 'BOSS', 'MANAGER', 'BEAUTICIAN')
  async updateSchedule(
    @Param('id') id: string,
    @Param('scheduleId') scheduleId: string,
    @Body() dto: UpdateScheduleDto,
  ) {
    return this.beauticiansService.updateSchedule(id, scheduleId, dto);
  }

  // ========== 评价接口 ==========

  @Get(':id/reviews')
  @ApiOperation({ summary: '客户评价' })
  @Roles('ADMIN', 'BOSS', 'MANAGER')
  async getReviews(
    @Param('id') id: string,
    @Query() query: QueryBeauticianDto,
  ) {
    return this.beauticiansService.getReviews(id, query);
  }
}
