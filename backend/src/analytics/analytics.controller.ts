import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { QueryAnalyticsDto, ExportAnalyticsDto } from './dto/query-analytics.dto';
import {
  DashboardKpiResponseDto,
  TopServiceDto,
  TrafficAnalysisResponseDto,
  RevenueAnalysisResponseDto,
  EfficiencyAnalysisResponseDto,
  SatisfactionResponseDto,
  CustomerAnalysisResponseDto,
  ExportResponseDto,
} from './dto/analytics.response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('运营分析')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('dashboard')
  @ApiOperation({ summary: '仪表盘 KPI（今日预约数、本月客流量、总业绩、新增客户、热门项目 TOP5）' })
  async getDashboardKpi(): Promise<DashboardKpiResponseDto> {
    return this.analyticsService.getDashboardKpi();
  }

  @Get('traffic')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '客流分析（每日/每周/每月客流量、新客占比、复购率、高峰时段）' })
  async getTrafficAnalysis(@Query() query: QueryAnalyticsDto): Promise<TrafficAnalysisResponseDto> {
    return this.analyticsService.getTrafficAnalysis(query);
  }

  @Get('revenue')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '业绩分析（按时间段、项目类型、美容师统计）' })
  async getRevenueAnalysis(@Query() query: QueryAnalyticsDto): Promise<RevenueAnalysisResponseDto> {
    return this.analyticsService.getRevenueAnalysis(query);
  }

  @Get('efficiency')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '运营效率（预约转化率、核销率、人均服务单数、平均消费）' })
  async getEfficiencyAnalysis(@Query() query: QueryAnalyticsDto): Promise<EfficiencyAnalysisResponseDto> {
    return this.analyticsService.getEfficiencyAnalysis(query);
  }

  @Get('satisfaction')
  @ApiOperation({ summary: '满意度统计（整体满意度、各维度评分）' })
  async getSatisfactionAnalysis(@Query() query: QueryAnalyticsDto): Promise<SatisfactionResponseDto> {
    return this.analyticsService.getSatisfactionAnalysis(query);
  }

  @Get('customers')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '客户分析（新增趋势、消费分布、流失率）' })
  async getCustomerAnalysis(@Query() query: QueryAnalyticsDto): Promise<CustomerAnalysisResponseDto> {
    return this.analyticsService.getCustomerAnalysis(query);
  }

  @Get('export')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '导出报表' })
  async exportReport(@Query() query: ExportAnalyticsDto): Promise<ExportResponseDto> {
    return this.analyticsService.exportReport(query);
  }
}
