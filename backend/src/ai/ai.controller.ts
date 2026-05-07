import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiParam } from '@nestjs/swagger';
import { AiService } from './ai.service';
import {
  QueryChurnRiskDto,
  BriefingQueryDto,
  BriefingPeriod,
  AssignChurnRiskDto,
  ChatMessageDto,
  PushDecisionDto,
  TrackDecisionDto,
} from './dto/query-ai.dto';
import {
  AiDashboardResponseDto,
  AiBriefingResponseDto,
  ChurnRiskListResponseDto,
  AiBenchmarkResponseDto,
  AiCompetitorsResponseDto,
  AiChatResponseDto,
  AiChatHistoryResponseDto,
  AiDecisionListResponseDto,
  PushDecisionResponseDto,
  TrackDecisionResponseDto,
} from './dto/ai.response.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('AI 决策')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  // ==================== AI 经营总览 ====================

  @Get('dashboard')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: 'AI经营总览（聚合业绩/客流/成本/利润，生成6张核心指标卡片数据）' })
  async getDashboard(): Promise<AiDashboardResponseDto> {
    return this.aiService.getDashboard();
  }

  // ==================== AI 经营简报（兼容旧版 + AI增强版） ====================

  @Get('briefing')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: 'AI经营简报（生成每日/每周/每月简报内容）' })
  async getBriefing(@Query() query: BriefingQueryDto): Promise<AiBriefingResponseDto> {
    return this.aiService.getBriefing(query);
  }

  /**
   * AI 增强版经营简报
   * POST /ai/briefing/enhanced
   * 调用真实 AI 模型生成深度分析报告
   */
  @Post('briefing/enhanced')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({
    summary: 'AI增强版经营简报（调用AI模型生成深度分析）',
    description: '基于真实门店数据，调用AI大模型生成包含亮点、问题、流失隐患、增长点、建议的深度经营分析报告',
  })
  async generateBusinessBriefing(
    @Body('period') period: 'daily' | 'weekly' | 'monthly' = 'daily',
  ) {
    return this.aiService.generateBusinessBriefing(period);
  }

  // ==================== 客户流失预警（兼容旧版 + AI增强版） ====================

  @Get('churn-risk')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '客户流失预警列表（基于lastVisitDays, visitFrequency, satisfaction计算riskScore）' })
  async getChurnRiskList(@Query() query: QueryChurnRiskDto): Promise<ChurnRiskListResponseDto> {
    return this.aiService.getChurnRiskList(query);
  }

  @Post('churn-risk/:id/assign')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '指派跟进人' })
  @ApiParam({ name: 'id', description: '流失风险记录ID' })
  async assignChurnRisk(
    @Param('id') id: string,
    @Body() dto: AssignChurnRiskDto,
  ): Promise<{ success: boolean }> {
    return this.aiService.assignChurnRisk(id, dto);
  }

  @Post('churn-risk/calculate')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '计算客户流失风险' })
  async calculateChurnRisk(@Body('clientId') clientId?: string): Promise<{ count: number }> {
    return this.aiService.calculateChurnRisk(clientId);
  }

  /**
   * AI 增强版客户流失分析
   * POST /ai/churn-risk/analyze
   * 调用真实 AI 模型生成深度流失分析和挽回策略
   */
  @Post('churn-risk/analyze')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({
    summary: 'AI客户流失分析（调用AI模型生成挽回策略）',
    description: '基于客户消费历史、RFM模型，调用AI生成包含风险等级、挽回策略（发什么券、做什么护理、回访话术）的深度分析报告',
  })
  async generateChurnAnalysis(@Body('clientId') clientId: string) {
    return this.aiService.generateChurnAnalysis(clientId);
  }

  // ==================== 行业对标（兼容旧版 + AI增强版） ====================

  @Get('benchmark')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '行业对标数据（模拟本店vs行业均值）' })
  async getBenchmark(): Promise<AiBenchmarkResponseDto> {
    return this.aiService.getBenchmark();
  }

  /**
   * AI 增强版行业对标
   * POST /ai/benchmark/enhanced
   * 调用真实 AI 模型生成深度对标分析
   */
  @Post('benchmark/enhanced')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({
    summary: 'AI行业对标分析（调用AI模型生成深度对标）',
    description: '查询本店数据，结合行业基准，调用AI生成对标分析和提升建议',
  })
  async generateIndustryBenchmark() {
    return this.aiService.generateIndustryBenchmark();
  }

  // ==================== 竞品动态 ====================

  @Get('competitors')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '竞品动态（模拟数据）' })
  async getCompetitors(): Promise<AiCompetitorsResponseDto> {
    return this.aiService.getCompetitors();
  }

  // ==================== AI 智能问答（兼容旧版 + AI增强版） ====================

  @Post('chat')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({
    summary: 'AI智能问答（接收问题，返回AI回答，格式：结论→原因→3条动作）',
    description: '支持多轮对话，注入门店数据上下文，返回结构化的经营建议',
  })
  async chat(@Body() dto: ChatMessageDto): Promise<AiChatResponseDto> {
    return this.aiService.chat(dto);
  }

  /**
   * AI 增强版智能问答
   * POST /ai/chat/enhanced
   * 支持对话历史，调用真实 AI 模型
   */
  @Post('chat/enhanced')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({
    summary: 'AI增强版智能问答（支持多轮对话）',
    description: '接收对话历史，注入系统Prompt（角色设定+行业知识+数据上下文），调用AI API返回严格格式的回答',
  })
  async chatWithAI(
    @Body() dto: { messages: Array<{ role: 'user' | 'assistant'; content: string }> },
  ) {
    return this.aiService.chatWithAI(dto.messages);
  }

  @Get('chat/history')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '聊天记录' })
  async getChatHistory(@Query('sessionId') sessionId: string): Promise<AiChatHistoryResponseDto> {
    return this.aiService.getChatHistory(sessionId);
  }

  // ==================== AI 决策建议 ====================

  @Get('decisions')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: 'AI决策建议列表' })
  async getDecisions(): Promise<AiDecisionListResponseDto> {
    return this.aiService.getDecisions();
  }

  @Post('decisions/:id/push')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '推送决策至管理员' })
  @ApiParam({ name: 'id', description: '决策ID' })
  async pushDecision(
    @Param('id') id: string,
    @Body() dto?: PushDecisionDto,
  ): Promise<PushDecisionResponseDto> {
    return this.aiService.pushDecision(id, dto);
  }

  @Patch('decisions/:id/track')
  @Roles(Role.ADMIN, Role.BOSS)
  @ApiOperation({ summary: '更新执行进度' })
  @ApiParam({ name: 'id', description: '决策ID' })
  async trackDecision(
    @Param('id') id: string,
    @Body() dto: TrackDecisionDto,
  ): Promise<TrackDecisionResponseDto> {
    return this.aiService.trackDecision(id, dto);
  }
}
