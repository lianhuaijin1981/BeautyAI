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
import { ActivitiesService } from './activities.service';
import { CreateActivityDto } from './dto/create-activity.dto';
import { UpdateActivityDto } from './dto/update-activity.dto';
import { QueryActivityDto } from './dto/query-activity.dto';
import { ActivityResponseDto } from './dto/activity-response.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@ApiTags('活动管理')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('activities')
export class ActivitiesController {
  constructor(private readonly activitiesService: ActivitiesService) {}

  @Get()
  @ApiOperation({ summary: '活动列表（支持筛选 isActive, date range）' })
  @ApiResponse({ status: 200, description: '成功', type: ActivityResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER', 'CLIENT')
  async findAll(@Query() query: QueryActivityDto) {
    return this.activitiesService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '活动详情' })
  @ApiResponse({ status: 200, description: '成功', type: ActivityResponseDto })
  @Roles('ADMIN', 'BOSS', 'MANAGER', 'CLIENT')
  async findOne(@Param('id') id: string) {
    return this.activitiesService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: '创建活动' })
  @ApiResponse({ status: 201, description: '创建成功', type: ActivityResponseDto })
  @Roles('ADMIN', 'BOSS')
  async create(@Body() dto: CreateActivityDto) {
    return this.activitiesService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新活动' })
  @ApiResponse({ status: 200, description: '更新成功', type: ActivityResponseDto })
  @Roles('ADMIN', 'BOSS')
  async update(@Param('id') id: string, @Body() dto: UpdateActivityDto) {
    return this.activitiesService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除活动（软删除）' })
  @ApiResponse({ status: 200, description: '删除成功' })
  @Roles('ADMIN', 'BOSS')
  async remove(@Param('id') id: string) {
    return this.activitiesService.remove(id);
  }
}
