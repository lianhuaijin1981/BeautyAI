import { ApiProperty } from '@nestjs/swagger';
import { ChurnRisk, AiDecision, AiChat } from '@prisma/client';

// ============ AI 经营总览 ============

export class KpiCardDto {
  @ApiProperty({ description: '指标名称' })
  title: string;

  @ApiProperty({ description: '指标值' })
  value: number | string;

  @ApiProperty({ description: '环比变化(%)', required: false })
  changePercent?: number;

  @ApiProperty({ description: '趋势(up/down/flat)', required: false })
  trend?: string;

  @ApiProperty({ description: 'AI 洞察建议', required: false })
  insight?: string;

  @ApiProperty({ description: '单位', required: false })
  unit?: string;
}

export class AiDashboardResponseDto {
  @ApiProperty({ description: '总览卡片列表', type: [KpiCardDto] })
  cards: KpiCardDto[];

  @ApiProperty({ description: 'AI 综合评分(0-100)' })
  healthScore: number;

  @ApiProperty({ description: '评分等级' })
  healthLevel: string;

  @ApiProperty({ description: 'AI 总结建议' })
  summary: string;

  @ApiProperty({ description: '重点关注事项' })
  focusAreas: string[];

  @ApiProperty({ description: '生成时间' })
  generatedAt: Date;
}

// ============ AI 经营简报 ============

export class AiBriefingSectionDto {
  @ApiProperty({ description: '段落标题' })
  title: string;

  @ApiProperty({ description: '段落内容' })
  content: string;
}

export class AiBriefingResponseDto {
  @ApiProperty({ description: '简报周期(daily/weekly/monthly)' })
  period: string;

  @ApiProperty({ description: '简报标题' })
  title: string;

  @ApiProperty({ description: '简报正文段落', type: [AiBriefingSectionDto] })
  sections: AiBriefingSectionDto[];

  @ApiProperty({ description: '关键数据摘要' })
  keyMetrics: Record<string, string | number>;

  @ApiProperty({ description: 'AI 建议动作' })
  actionItems: string[];

  @ApiProperty({ description: '生成时间' })
  generatedAt: Date;
}

// ============ 客户流失预警 ============

export class ChurnRiskResponseDto implements ChurnRisk {
  @ApiProperty({ description: 'ID' })
  id: string;

  @ApiProperty({ description: '客户ID' })
  clientId: string;

  @ApiProperty({ description: '流失风险分数(0-100)' })
  riskScore: number;

  @ApiProperty({ description: '风险等级(low/medium/high/critical)' })
  riskLevel: string;

  @ApiProperty({ description: '距最后到店天数' })
  lastVisitDays: number;

  @ApiProperty({ description: '到店频率(次/月)' })
  visitFrequency: any;

  @ApiProperty({ description: '平均满意度(1-5)' })
  avgSatisfaction: any;

  @ApiProperty({ description: 'AI 标签' })
  aiTag: string;

  @ApiProperty({ description: '挽回策略', required: false })
  recoveryStrategy: any;

  @ApiProperty({ description: '指派跟进人ID', required: false })
  assignedTo: string | null;

  @ApiProperty({ description: '跟进状态' })
  followUpStatus: string;

  @ApiProperty({ description: '创建时间' })
  createdAt: Date;
}

export class ChurnRiskListResponseDto {
  @ApiProperty({ description: '数据列表', type: [ChurnRiskResponseDto] })
  list: ChurnRiskResponseDto[];

  @ApiProperty({ description: '总数' })
  total: number;

  @ApiProperty({ description: '高风险数量' })
  highRiskCount: number;

  @ApiProperty({ description: '页码' })
  page: number;

  @ApiProperty({ description: '每页数量' })
  pageSize: number;
}

// ============ 行业对标 ============

export class BenchmarkMetricDto {
  @ApiProperty({ description: '指标名称' })
  name: string;

  @ApiProperty({ description: '本店数值' })
  storeValue: number;

  @ApiProperty({ description: '行业均值' })
  industryAvg: number;

  @ApiProperty({ description: '行业Top10%' })
  industryTop10: number;

  @ApiProperty({ description: '本店排名百分位', required: false })
  percentile?: number;

  @ApiProperty({ description: '差距分析', required: false })
  gap?: string;
}

export class AiBenchmarkResponseDto {
  @ApiProperty({ description: '对标指标列表', type: [BenchmarkMetricDto] })
  metrics: BenchmarkMetricDto[];

  @ApiProperty({ description: '综合对标评分' })
  overallScore: number;

  @ApiProperty({ description: '优势领域', type: [String] })
  strengths: string[];

  @ApiProperty({ description: '改进空间', type: [String] })
  weaknesses: string[];

  @ApiProperty({ description: '生成时间' })
  generatedAt: Date;
}

// ============ 竞品动态 ============

export class CompetitorActivityDto {
  @ApiProperty({ description: '活动标题' })
  title: string;

  @ApiProperty({ description: '活动描述' })
  description: string;

  @ApiProperty({ description: '活动类型' })
  type: string;

  @ApiProperty({ description: '影响评估' })
  impact: string;

  @ApiProperty({ description: '建议应对措施' })
  recommendation: string;
}

export class AiCompetitorsResponseDto {
  @ApiProperty({ description: '竞品动态列表', type: [CompetitorActivityDto] })
  activities: CompetitorActivityDto[];

  @ApiProperty({ description: '市场趋势总结' })
  marketTrend: string;

  @ApiProperty({ description: '对本店的影响评估' })
  impactAssessment: string;

  @ApiProperty({ description: '建议应对策略', type: [String] })
  strategies: string[];

  @ApiProperty({ description: '数据时间' })
  generatedAt: Date;
}

// ============ AI Chat ============

export class AiChatResponseDto {
  @ApiProperty({ description: '会话ID' })
  sessionId: string;

  @ApiProperty({ description: 'AI 回答内容' })
  answer: string;

  @ApiProperty({ description: '结论部分' })
  conclusion: string;

  @ApiProperty({ description: '原因分析' })
  reason: string;

  @ApiProperty({ description: '落地动作（3条）', type: [String] })
  actions: string[];

  @ApiProperty({ description: '消息ID' })
  messageId: string;

  @ApiProperty({ description: '响应时间(ms)' })
  responseTime: number;

  @ApiProperty({ description: '生成时间' })
  generatedAt: Date;
}

export class AiChatMessageDto {
  @ApiProperty({ description: '消息ID' })
  id: string;

  @ApiProperty({ description: '角色(user/assistant)' })
  role: string;

  @ApiProperty({ description: '内容' })
  content: string;

  @ApiProperty({ description: '元数据', required: false })
  metadata: any;

  @ApiProperty({ description: '创建时间' })
  createdAt: Date;
}

export class AiChatHistoryResponseDto {
  @ApiProperty({ description: '会话ID' })
  sessionId: string;

  @ApiProperty({ description: '消息列表', type: [AiChatMessageDto] })
  messages: AiChatMessageDto[];

  @ApiProperty({ description: '消息总数' })
  total: number;
}

// ============ AI 决策建议 ============

export class AiDecisionResponseDto implements AiDecision {
  @ApiProperty({ description: 'ID' })
  id: string;

  @ApiProperty({ description: '决策类型' })
  type: string;

  @ApiProperty({ description: '标题' })
  title: string;

  @ApiProperty({ description: '内容详情' })
  content: any;

  @ApiProperty({ description: '状态(NEW/PUSHED/EXECUTED/CLOSED)' })
  status: string;

  @ApiProperty({ description: '推送时间', required: false })
  pushedAt: Date | null;

  @ApiProperty({ description: '执行时间', required: false })
  executedAt: Date | null;

  @ApiProperty({ description: '执行效果评估', required: false })
  effectiveness: any;

  @ApiProperty({ description: '创建时间' })
  createdAt: Date;
}

export class AiDecisionListResponseDto {
  @ApiProperty({ description: '数据列表', type: [AiDecisionResponseDto] })
  list: AiDecisionResponseDto[];

  @ApiProperty({ description: '总数' })
  total: number;

  @ApiProperty({ description: '待处理数量' })
  pendingCount: number;

  @ApiProperty({ description: '已推送数量' })
  pushedCount: number;

  @ApiProperty({ description: '已执行数量' })
  executedCount: number;

  @ApiProperty({ description: '页码' })
  page: number;

  @ApiProperty({ description: '每页数量' })
  pageSize: number;
}

export class PushDecisionResponseDto {
  @ApiProperty({ description: '决策ID' })
  id: string;

  @ApiProperty({ description: '推送状态' })
  status: string;

  @ApiProperty({ description: '推送时间' })
  pushedAt: Date;
}

export class TrackDecisionResponseDto {
  @ApiProperty({ description: '决策ID' })
  id: string;

  @ApiProperty({ description: '更新后的状态' })
  status: string;

  @ApiProperty({ description: '执行效果' })
  effectiveness: any;
}
