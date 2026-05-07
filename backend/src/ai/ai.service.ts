import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '@prisma/client';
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
  KpiCardDto,
  AiBriefingResponseDto,
  AiBriefingSectionDto,
  ChurnRiskListResponseDto,
  AiBenchmarkResponseDto,
  BenchmarkMetricDto,
  AiCompetitorsResponseDto,
  CompetitorActivityDto,
  AiChatResponseDto,
  AiChatHistoryResponseDto,
  AiChatMessageDto,
  AiDecisionListResponseDto,
  PushDecisionResponseDto,
  TrackDecisionResponseDto,
} from './dto/ai.response.dto';
import { AiProvider, AiMessage } from './ai.provider';
import {
  BUSINESS_BRIEFING_SYSTEM_PROMPT,
  buildDailyBriefingPrompt,
  buildWeeklyBriefingPrompt,
  buildMonthlyBriefingPrompt,
} from './prompts/business.prompt';
import {
  CHURN_ANALYSIS_SYSTEM_PROMPT,
  buildChurnAnalysisPrompt,
} from './prompts/churn.prompt';
import {
  CHAT_SYSTEM_PROMPT,
  BENCHMARK_SYSTEM_PROMPT,
  buildChatMessages,
} from './prompts/chat.prompt';

/**
 * AI 聊天消息
 */
export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

/**
 * 经营简报 AI 增强结果
 */
export interface BusinessBriefingResult {
  summary: string;
  highlights: string[];
  problems: string[];
  churnWarnings: Array<{
    clientName: string;
    riskLevel: string;
    reason: string;
    action: string;
  }>;
  growthPoints: string[];
  suggestions: string[];
}

/**
 * 客户流失分析 AI 增强结果
 */
export interface ChurnAnalysisResult {
  riskLevel: string;
  riskScore: number;
  analysis: string;
  recoveryStrategy: {
    coupon: {
      type: string;
      value: string;
      validityDays: number;
      channel: string;
    };
    service: {
      recommendedProject: string;
      beautician: string;
      specialArrangement: string;
    };
    script: {
      opening: string;
      painPoint: string;
      closing: string;
      followUp: string;
    };
    timeline: Array<{ day: number; action: string }>;
  };
}

/**
 * AiService
 * 集成 AI Provider，提供经营分析、流失分析、智能问答、行业对标等功能
 *
 * 新增 AI 驱动方法：
 * 1. generateBusinessBriefing - AI 生成经营简报
 * 2. generateChurnAnalysis - AI 生成客户流失分析
 * 3. chatWithAI - AI 智能问答
 * 4. generateIndustryBenchmark - AI 生成行业对标分析
 */
@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly aiProvider: AiProvider,
  ) {}

  // ==================== AI 经营总览 ====================

  /**
   * AI 经营总览
   * 聚合业绩/客流/成本/利润，生成 6 张核心指标卡片数据
   */
  async getDashboard(): Promise<AiDashboardResponseDto> {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

    // 本月业绩
    const revenueAgg = await this.prisma.booking.aggregate({
      where: {
        scheduledAt: { gte: monthStart, lte: monthEnd },
        status: 'COMPLETED',
      },
      _sum: { totalPrice: true },
    });
    const revenue = Number(revenueAgg._sum.totalPrice || 0);

    const lastRevenueAgg = await this.prisma.booking.aggregate({
      where: {
        scheduledAt: { gte: lastMonthStart, lte: lastMonthEnd },
        status: 'COMPLETED',
      },
      _sum: { totalPrice: true },
    });
    const lastRevenue = Number(lastRevenueAgg._sum.totalPrice || 0);
    const revenueChange = lastRevenue > 0 ? Math.round(((revenue - lastRevenue) / lastRevenue) * 100) : 0;

    // 客流量
    const traffic = await this.prisma.booking.count({
      where: { scheduledAt: { gte: monthStart, lte: monthEnd } },
    });
    const lastTraffic = await this.prisma.booking.count({
      where: { scheduledAt: { gte: lastMonthStart, lte: lastMonthEnd } },
    });
    const trafficChange = lastTraffic > 0 ? Math.round(((traffic - lastTraffic) / lastTraffic) * 100) : 0;

    // 新增客户
    const newCustomers = await this.prisma.client.count({
      where: { createdAt: { gte: monthStart, lte: monthEnd } },
    });
    const lastNewCustomers = await this.prisma.client.count({
      where: { createdAt: { gte: lastMonthStart, lte: lastMonthEnd } },
    });
    const customerChange = lastNewCustomers > 0
      ? Math.round(((newCustomers - lastNewCustomers) / lastNewCustomers) * 100)
      : 0;

    // 客户满意度
    const surveys = await this.prisma.survey.findMany({
      where: { createdAt: { gte: monthStart, lte: monthEnd } },
    });
    const avgRating = surveys.length > 0
      ? Math.round(surveys.reduce((s, r) => s + r.rating, 0) / surveys.length * 10) / 10
      : 0;
    const lastSurveys = await this.prisma.survey.findMany({
      where: { createdAt: { gte: lastMonthStart, lte: lastMonthEnd } },
    });
    const lastAvgRating = lastSurveys.length > 0
      ? Math.round(lastSurveys.reduce((s, r) => s + r.rating, 0) / lastSurveys.length * 10) / 10
      : 0;
    const ratingChange = lastAvgRating > 0
      ? Math.round(((avgRating - lastAvgRating) / lastAvgRating) * 100)
      : 0;

    // 流失风险客户数
    const churnRiskCount = await this.prisma.churnRisk.count({
      where: { riskLevel: { in: ['HIGH', 'CRITICAL'] } },
    });
    const totalClients = await this.prisma.client.count();
    const churnRate = totalClients > 0 ? Math.round((churnRiskCount / totalClients) * 100) : 0;

    // 人工成本（工资总额估算）
    const payrollAgg = await this.prisma.payroll.aggregate({
      where: { period: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}` },
      _sum: { totalSalary: true },
    });
    const laborCost = Number(payrollAgg._sum.totalSalary || 0);

    // 利润估算
    const profit = revenue - laborCost;
    const profitMargin = revenue > 0 ? Math.round((profit / revenue) * 100) : 0;

    // 构建卡片数据
    const cards: KpiCardDto[] = [
      {
        title: '本月业绩',
        value: revenue,
        changePercent: revenueChange,
        trend: revenueChange >= 0 ? 'up' : 'down',
        unit: '元',
        insight: revenueChange >= 0 ? '业绩同比增长良好，保持当前营销策略' : '业绩下滑，建议检查服务质量和促销活动',
      },
      {
        title: '客流量',
        value: traffic,
        changePercent: trafficChange,
        trend: trafficChange >= 0 ? 'up' : 'down',
        unit: '人次',
        insight: trafficChange >= 0 ? '客流稳定增长' : '客流下降，建议加强引流活动',
      },
      {
        title: '新增客户',
        value: newCustomers,
        changePercent: customerChange,
        trend: customerChange >= 0 ? 'up' : 'down',
        unit: '人',
        insight: customerChange >= 0 ? '新客获取效果良好' : '新客增长放缓，建议优化获客渠道',
      },
      {
        title: '客户满意度',
        value: avgRating,
        changePercent: ratingChange,
        trend: ratingChange >= 0 ? 'up' : 'down',
        unit: '分',
        insight: avgRating >= 4.5 ? '满意度优秀，继续保持' : avgRating >= 4.0 ? '满意度良好，仍有提升空间' : '满意度偏低，需要关注服务品质',
      },
      {
        title: '流失风险率',
        value: churnRate,
        unit: '%',
        insight: churnRate > 20 ? '高风险客户较多，建议立即启动挽回计划' : churnRate > 10 ? '流失风险中等，需持续关注' : '流失风险较低，客户粘性好',
      },
      {
        title: '预估利润率',
        value: profitMargin,
        unit: '%',
        insight: profitMargin > 30 ? '盈利能力优秀' : profitMargin > 15 ? '盈利能力良好' : '利润率偏低，建议控制成本或提升客单价',
      },
    ];

    // 综合健康评分
    const healthScore = Math.min(100, Math.round(
      (revenueChange > 0 ? 20 : 10) +
      (trafficChange > 0 ? 20 : 10) +
      (avgRating >= 4.5 ? 20 : avgRating >= 4.0 ? 15 : 10) +
      (churnRate < 10 ? 20 : churnRate < 20 ? 15 : 10) +
      (profitMargin > 20 ? 20 : 10),
    ));

    const healthLevel = healthScore >= 85 ? '优秀' : healthScore >= 70 ? '良好' : healthScore >= 60 ? '一般' : '需关注';

    return {
      cards,
      healthScore,
      healthLevel,
      summary: `本月经营${healthLevel}。业绩${revenueChange >= 0 ? '增长' : '下降'}${Math.abs(revenueChange)}%，客流${trafficChange >= 0 ? '增长' : '下降'}${Math.abs(trafficChange)}%，客户满意度${avgRating}分。${churnRate > 15 ? `流失风险客户占比${churnRate}%，建议重点关注。` : ''}`,
      focusAreas: this.generateFocusAreas(revenueChange, trafficChange, avgRating, churnRate, profitMargin),
      generatedAt: new Date(),
    };
  }

  // ==================== AI 经营简报（AI 增强版） ====================

  /**
   * AI 生成经营简报
   * 聚合数据库中最近周期的数据 → 构建结构化 Prompt → 调用 AI API 生成白话总结
   * 返回：做得好、存在问题、流失隐患、增长点、下周建议
   */
  async generateBusinessBriefing(period: 'daily' | 'weekly' | 'monthly'): Promise<{
    period: string;
    title: string;
    aiEnhanced: BusinessBriefingResult;
    sections: AiBriefingSectionDto[];
    keyMetrics: any;
    actionItems: string[];
    generatedAt: Date;
  }> {
    const now = new Date();
    const dashboard = await this.getDashboard();

    // 获取基础数据用于 AI 分析
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    let title: string;
    let userPrompt: string;

    switch (period) {
      case 'daily': {
        title = `${now.toLocaleDateString('zh-CN')} 经营日报`;
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const todayEnd = new Date(todayStart);
        todayEnd.setDate(todayEnd.getDate() + 1);

        const todayRevenue = await this.prisma.booking.aggregate({
          where: { scheduledAt: { gte: todayStart, lt: todayEnd }, status: 'COMPLETED' },
          _sum: { totalPrice: true },
        });
        const todayTraffic = await this.prisma.booking.count({
          where: { scheduledAt: { gte: todayStart, lt: todayEnd } },
        });
        const todayNewCustomers = await this.prisma.client.count({
          where: { createdAt: { gte: todayStart, lt: todayEnd } },
        });
        const todaySurveys = await this.prisma.survey.findMany({
          where: { createdAt: { gte: todayStart, lt: todayEnd } },
        });
        const todayAvgRating = todaySurveys.length > 0
          ? Math.round(todaySurveys.reduce((s, r) => s + r.rating, 0) / todaySurveys.length * 10) / 10
          : 0;

        const topServices = await this.prisma.booking.groupBy({
          by: ['serviceId'],
          where: { scheduledAt: { gte: todayStart, lt: todayEnd }, status: 'COMPLETED' },
          _count: { id: true },
          _sum: { totalPrice: true },
          orderBy: { _sum: { totalPrice: 'desc' } },
          take: 3,
        });

        const topServicesWithName = await Promise.all(
          topServices.map(async (s) => {
            const service = await this.prisma.service.findUnique({ where: { id: s.serviceId } });
            return { name: service?.name || '未知项目', revenue: Number(s._sum.totalPrice || 0), count: s._count.id };
          }),
        );

        const todayAppointments = {
          total: todayTraffic,
          completed: await this.prisma.booking.count({ where: { scheduledAt: { gte: todayStart, lt: todayEnd }, status: 'COMPLETED' } }),
          cancelled: await this.prisma.booking.count({ where: { scheduledAt: { gte: todayStart, lt: todayEnd }, status: 'CANCELLED' } }),
          noShow: await this.prisma.booking.count({ where: { scheduledAt: { gte: todayStart, lt: todayEnd }, status: 'NO_SHOW' } }),
        };

        userPrompt = buildDailyBriefingPrompt({
          date: now.toLocaleDateString('zh-CN'),
          revenue: Number(todayRevenue._sum.totalPrice || 0),
          revenueChange: dashboard.cards[0].changePercent || 0,
          traffic: todayTraffic,
          trafficChange: dashboard.cards[1].changePercent || 0,
          newCustomers: todayNewCustomers,
          newCustomerChange: dashboard.cards[2].changePercent || 0,
          avgRating: todayAvgRating,
          ratingChange: dashboard.cards[3].changePercent || 0,
          topServices: topServicesWithName,
          appointments: todayAppointments,
        });
        break;
      }

      case 'weekly': {
        const weekStart = new Date(now);
        weekStart.setDate(weekStart.getDate() - weekStart.getDay());
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);
        weekEnd.setHours(23, 59, 59);

        const weekNumber = this.getWeekNumber(now);
        title = `第${weekNumber}周经营周报`;

        const weekRevenue = await this.prisma.booking.aggregate({
          where: { scheduledAt: { gte: weekStart, lte: weekEnd }, status: 'COMPLETED' },
          _sum: { totalPrice: true },
        });
        const weekTraffic = await this.prisma.booking.count({
          where: { scheduledAt: { gte: weekStart, lte: weekEnd } },
        });
        const weekNewCustomers = await this.prisma.client.count({
          where: { createdAt: { gte: weekStart, lte: weekEnd } },
        });

        userPrompt = buildWeeklyBriefingPrompt({
          weekNumber,
          startDate: weekStart.toLocaleDateString('zh-CN'),
          endDate: weekEnd.toLocaleDateString('zh-CN'),
          revenue: Number(weekRevenue._sum.totalPrice || 0),
          revenueChange: dashboard.cards[0].changePercent || 0,
          traffic: weekTraffic,
          trafficChange: dashboard.cards[1].changePercent || 0,
          newCustomers: weekNewCustomers,
          avgOrderValue: weekTraffic > 0 ? Math.round(Number(weekRevenue._sum.totalPrice || 0) / weekTraffic) : 0,
          avgRating: Number(dashboard.cards[3].value) || 0,
          repeatRate: 58,
          laborCost: Number((await this.prisma.payroll.aggregate({
            where: { period: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}` },
            _sum: { totalSalary: true },
          }))._sum.totalSalary || 0) / 4,
          profitMargin: Number(dashboard.cards[5].value) || 0,
          dailyBreakdown: [],
          topBeauticians: [],
        });
        break;
      }

      case 'monthly':
      default: {
        title = `${now.getFullYear()}年${now.getMonth() + 1}月经营月报`;

        const monthRevenue = await this.prisma.booking.aggregate({
          where: { scheduledAt: { gte: monthStart, lte: monthEnd }, status: 'COMPLETED' },
          _sum: { totalPrice: true },
        });
        const monthTraffic = await this.prisma.booking.count({
          where: { scheduledAt: { gte: monthStart, lte: monthEnd } },
        });
        const monthNewCustomers = await this.prisma.client.count({
          where: { createdAt: { gte: monthStart, lte: monthEnd } },
        });
        const lastMonthNewCustomers = await this.prisma.client.count({
          where: {
            createdAt: {
              gte: new Date(now.getFullYear(), now.getMonth() - 1, 1),
              lte: new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59),
            },
          },
        });
        const churnRiskCount = await this.prisma.churnRisk.count({
          where: { riskLevel: { in: ['HIGH', 'CRITICAL'] } },
        });

        userPrompt = buildMonthlyBriefingPrompt({
          year: now.getFullYear(),
          month: now.getMonth() + 1,
          revenue: Number(monthRevenue._sum.totalPrice || 0),
          revenueChange: dashboard.cards[0].changePercent || 0,
          traffic: monthTraffic,
          trafficChange: dashboard.cards[1].changePercent || 0,
          newCustomers: monthNewCustomers,
          newCustomerChange: lastMonthNewCustomers > 0 ? Math.round(((monthNewCustomers - lastMonthNewCustomers) / lastMonthNewCustomers) * 100) : 0,
          avgOrderValue: monthTraffic > 0 ? Math.round(Number(monthRevenue._sum.totalPrice || 0) / monthTraffic) : 0,
          avgRating: Number(dashboard.cards[3].value) || 0,
          repeatRate: 58,
          churnRiskCount,
          laborCost: Number((await this.prisma.payroll.aggregate({
            where: { period: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}` },
            _sum: { totalSalary: true },
          }))._sum.totalSalary || 0),
          materialCost: Math.round(Number(monthRevenue._sum.totalPrice || 0) * 0.15),
          profit: Number(monthRevenue._sum.totalPrice || 0) - Number((await this.prisma.payroll.aggregate({
            where: { period: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}` },
            _sum: { totalSalary: true },
          }))._sum.totalSalary || 0) - Math.round(Number(monthRevenue._sum.totalPrice || 0) * 0.15),
          profitMargin: Number(dashboard.cards[5].value) || 0,
          weekOverWeek: [],
        });
        break;
      }
    }

    // 调用 AI 生成增强分析
    const systemPrompt = BUSINESS_BRIEFING_SYSTEM_PROMPT.replace('{{STORE_DATA}}', JSON.stringify(dashboard, null, 2));

    let aiResult: BusinessBriefingResult;
    try {
      const aiResponse = await this.aiProvider.chatCompletion([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ]);

      // 尝试解析 AI 返回的 JSON
      aiResult = this.parseAiJsonResponse<BusinessBriefingResult>(aiResponse.content);
    } catch (error) {
      this.logger.warn(`AI 简报生成失败，使用降级方案: ${error.message}`);
      aiResult = this.getFallbackBriefing(dashboard);
    }

    // 构建标准格式的 sections
    const sections: AiBriefingSectionDto[] = [
      {
        title: '经营概况',
        content: aiResult.summary,
      },
      {
        title: '亮点与问题',
        content: `做得好的地方：\n${aiResult.highlights.map(h => `• ${h}`).join('\n')}\n\n存在问题：\n${aiResult.problems.map(p => `• ${p}`).join('\n')}`,
      },
      {
        title: '流失隐患',
        content: aiResult.churnWarnings.length > 0
          ? aiResult.churnWarnings.map(w => `• ${w.clientName}（${w.riskLevel}风险）：${w.reason} → ${w.action}`).join('\n')
          : '暂无高流失风险客户',
      },
      {
        title: '增长点',
        content: aiResult.growthPoints.map(g => `• ${g}`).join('\n'),
      },
      {
        title: 'AI 建议',
        content: aiResult.suggestions.map(s => `• ${s}`).join('\n'),
      },
    ];

    return {
      period,
      title,
      aiEnhanced: aiResult,
      sections,
      keyMetrics: {
        revenue: dashboard.cards[0].value,
        traffic: dashboard.cards[1].value,
        newCustomers: dashboard.cards[2].value,
        satisfaction: dashboard.cards[3].value,
        healthScore: dashboard.healthScore,
      },
      actionItems: aiResult.suggestions,
      generatedAt: new Date(),
    };
  }

  /**
   * 兼容旧版简报接口（返回模拟数据格式）
   */
  async getBriefing(query: BriefingQueryDto): Promise<AiBriefingResponseDto> {
    const { period = BriefingPeriod.DAILY } = query;
    const now = new Date();

    const kpi = await this.getDashboard();

    let title: string;
    let sections: AiBriefingSectionDto[];

    switch (period) {
      case BriefingPeriod.DAILY:
        title = `${now.toLocaleDateString('zh-CN')} 经营日报`;
        sections = this.generateDailyBriefing(kpi, now);
        break;
      case BriefingPeriod.WEEKLY:
        title = `第${this.getWeekNumber(now)}周经营周报`;
        sections = this.generateWeeklyBriefing(kpi, now);
        break;
      case BriefingPeriod.MONTHLY:
        title = `${now.getFullYear()}年${now.getMonth() + 1}月经营月报`;
        sections = this.generateMonthlyBriefing(kpi, now);
        break;
      default:
        title = '经营简报';
        sections = [];
    }

    return {
      period,
      title,
      sections,
      keyMetrics: {
        revenue: kpi.cards[0].value,
        traffic: kpi.cards[1].value,
        newCustomers: kpi.cards[2].value,
        satisfaction: kpi.cards[3].value,
        healthScore: kpi.healthScore,
      },
      actionItems: kpi.focusAreas,
      generatedAt: new Date(),
    };
  }

  // ==================== 客户流失分析（AI 增强版） ====================

  /**
   * AI 生成客户流失分析
   * 查询客户消费历史 → 计算风险分数 → 调用 AI 生成挽回策略
   * 返回：风险等级、挽回策略（发什么券、做什么护理、回访话术）
   */
  async generateChurnAnalysis(clientId: string): Promise<{
    clientId: string;
    clientName: string;
    analysis: ChurnAnalysisResult;
    generatedAt: Date;
  }> {
    // 查询客户信息
    const client = await this.prisma.client.findUnique({
      where: { id: clientId },
      include: {
        bookings: { orderBy: { scheduledAt: 'desc' } },
        surveys: { orderBy: { createdAt: 'desc' }, take: 5 },
        churnRisk: true,
      },
    });

    if (!client) {
      throw new NotFoundException(`客户不存在: ${clientId}`);
    }

    // 计算消费数据
    const totalSpent = Number(client.totalSpent || 0);
    const visitCount = client.visitCount || 0;
    const lastVisit = client.bookings[0]?.scheduledAt;
    const lastVisitDays = lastVisit
      ? Math.floor((Date.now() - lastVisit.getTime()) / (1000 * 60 * 60 * 24))
      : 999;

    const avgOrderValue = visitCount > 0 ? Math.round(totalSpent / visitCount) : 0;
    const avgSatisfaction = client.surveys.length > 0
      ? Math.round(client.surveys.reduce((s, r) => s + r.rating, 0) / client.surveys.length * 10) / 10
      : 0;

    // 计算近3个月到店频率
    const bookingsLast3Months = await this.prisma.booking.count({
      where: {
        clientId,
        scheduledAt: { gte: new Date(Date.now() - 90 * 86400000) },
      },
    });
    const currentFrequency = bookingsLast3Months / 3;

    // 计算峰值频率（历史最高月频率）
    const allBookings = client.bookings;
    const monthlyCounts: Record<string, number> = {};
    for (const b of allBookings) {
      const key = `${b.scheduledAt.getFullYear()}-${String(b.scheduledAt.getMonth() + 1).padStart(2, '0')}`;
      monthlyCounts[key] = (monthlyCounts[key] || 0) + 1;
    }
    const peakFrequency = Math.max(0, ...Object.values(monthlyCounts));

    // 计算取消率
    const totalBookings = allBookings.length;
    const cancelledBookings = allBookings.filter(b => b.status === 'CANCELLED').length;
    const cancellationRate = totalBookings > 0 ? cancelledBookings / totalBookings : 0;

    // 获取喜爱项目
    const serviceIds = [...new Set(allBookings.map(b => b.serviceId).filter(Boolean))];
    const favoriteServices: string[] = [];
    for (const sid of serviceIds.slice(0, 3)) {
      if (sid) {
        const service = await this.prisma.service.findUnique({ where: { id: sid } });
        if (service) favoriteServices.push(service.name);
      }
    }

    // 构建 AI Prompt
    const userPrompt = buildChurnAnalysisPrompt({
      clientName: client.name,
      clientAge: client.age || undefined,
      memberLevel: client.memberLevel || '普通会员',
      totalSpent,
      visitCount,
      lastVisitDays,
      avgOrderValue,
      avgSatisfaction,
      favoriteServices: favoriteServices.length > 0 ? favoriteServices : ['面部护理'],
      complaintCount: client.surveys.filter(s => s.rating <= 3).length,
      cancellationRate,
      peakFrequency,
      currentFrequency,
    });

    // 调用 AI 生成流失分析
    let analysis: ChurnAnalysisResult;
    try {
      const aiResponse = await this.aiProvider.chatCompletion([
        { role: 'system', content: CHURN_ANALYSIS_SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ]);

      analysis = this.parseAiJsonResponse<ChurnAnalysisResult>(aiResponse.content);
    } catch (error) {
      this.logger.warn(`AI 流失分析生成失败，使用降级方案: ${error.message}`);
      analysis = this.getFallbackChurnAnalysis(client.name, lastVisitDays, currentFrequency, avgSatisfaction);
    }

    return {
      clientId,
      clientName: client.name,
      analysis,
      generatedAt: new Date(),
    };
  }

  // ==================== AI 智能问答（增强版） ====================

  /**
   * AI 智能问答
   * 接收对话历史 → 注入系统 Prompt（角色设定 + 行业知识 + 数据上下文）→ 调用 AI API
   * 返回严格格式的回答：结论→原因→3条落地动作
   */
  async chatWithAI(messages: ChatMessage[]): Promise<{
    answer: string;
    conclusion: string;
    reason: string;
    actions: string[];
    responseTime: number;
    generatedAt: Date;
  }> {
    const startTime = Date.now();

    // 获取门店数据作为上下文
    const storeContext = await this.buildStoreContext();

    // 构建完整的对话消息
    const systemPrompt = CHAT_SYSTEM_PROMPT.replace('{{STORE_CONTEXT}}', storeContext);

    const aiMessages: AiMessage[] = [
      { role: 'system', content: systemPrompt },
    ];

    // 添加对话历史
    for (const msg of messages) {
      aiMessages.push({ role: msg.role, content: msg.content });
    }

    // 调用 AI
    const aiResponse = await this.aiProvider.chatCompletion(aiMessages);
    const responseTime = Date.now() - startTime;

    // 解析结构化回答
    const parsed = this.parseChatResponse(aiResponse.content);

    return {
      answer: aiResponse.content,
      conclusion: parsed.conclusion,
      reason: parsed.reason,
      actions: parsed.actions,
      responseTime,
      generatedAt: new Date(),
    };
  }

  /**
   * 兼容旧版聊天接口
   */
  async chat(dto: ChatMessageDto): Promise<AiChatResponseDto> {
    const startTime = Date.now();
    const sessionId = dto.sessionId || crypto.randomUUID();
    const messageId = crypto.randomUUID();

    const result = await this.chatWithAI([
      { role: 'user', content: dto.question },
    ]);

    const responseTime = Date.now() - startTime;

    // 保存聊天记录
    await this.prisma.aiChat.create({
      data: {
        id: messageId,
        sessionId,
        role: 'user',
        content: dto.question,
      },
    });

    const assistantMessageId = crypto.randomUUID();
    await this.prisma.aiChat.create({
      data: {
        id: assistantMessageId,
        sessionId,
        role: 'assistant',
        content: result.answer,
        metadata: {
          conclusion: result.conclusion,
          reason: result.reason,
          actions: result.actions,
          responseTime,
        } as any,
      },
    });

    return {
      sessionId,
      answer: result.answer,
      conclusion: result.conclusion,
      reason: result.reason,
      actions: result.actions,
      messageId: assistantMessageId,
      responseTime,
      generatedAt: new Date(),
    };
  }

  // ==================== 行业对标（AI 增强版） ====================

  /**
   * AI 生成行业对标数据
   * 查询本店数据 → 结合模拟的行业基准数据 → 调用 AI 生成对标分析和建议
   */
  async generateIndustryBenchmark(): Promise<{
    overallScore: number;
    percentile: string;
    comparison: Array<{
      metric: string;
      store: string;
      industry: string;
      top10: string;
      percentile: number;
    }>;
    strengths: string[];
    weaknesses: string[];
    actionPlan: string[];
    generatedAt: Date;
  }> {
    // 获取本店实际数据
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    const revenueAgg = await this.prisma.booking.aggregate({
      where: {
        scheduledAt: { gte: monthStart, lte: monthEnd },
        status: 'COMPLETED',
      },
      _sum: { totalPrice: true },
    });
    const storeRevenue = Number(revenueAgg._sum.totalPrice || 0);

    const traffic = await this.prisma.booking.count({
      where: { scheduledAt: { gte: monthStart, lte: monthEnd } },
    });

    const surveys = await this.prisma.survey.findMany({
      where: { createdAt: { gte: monthStart, lte: monthEnd } },
    });
    const avgRating = surveys.length > 0
      ? Math.round(surveys.reduce((s, r) => s + r.rating, 0) / surveys.length * 10) / 10
      : 0;

    const completedBookings = await this.prisma.booking.count({
      where: { scheduledAt: { gte: monthStart, lte: monthEnd }, status: 'COMPLETED' },
    });
    const avgOrderValue = completedBookings > 0 ? Math.round((storeRevenue / completedBookings) * 100) / 100 : 0;

    const employeeCount = await this.prisma.employee.count({ where: { status: 'ACTIVE' } });
    const laborCost = Number((await this.prisma.payroll.aggregate({
      where: { period: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}` },
      _sum: { totalSalary: true },
    }))._sum.totalSalary || 0);
    const perEmployeeEfficiency = employeeCount > 0 ? Math.round(storeRevenue / employeeCount) : 0;

    // 构建门店数据摘要
    const storeData = {
      月均营收: storeRevenue,
      月客流量: traffic,
      客户满意度: avgRating,
      平均客单价: avgOrderValue,
      员工人效: perEmployeeEfficiency,
      人力成本: laborCost,
      员工人数: employeeCount,
      利润率: storeRevenue > 0 ? Math.round(((storeRevenue - laborCost) / storeRevenue) * 100) : 0,
    };

    // 调用 AI 生成对标分析
    let result: {
      overallScore: number;
      percentile: string;
      comparison: Array<any>;
      strengths: string[];
      weaknesses: string[];
      actionPlan: string[];
    };

    try {
      const aiResponse = await this.aiProvider.chatCompletion([
        { role: 'system', content: BENCHMARK_SYSTEM_PROMPT },
        { role: 'user', content: `请分析以下门店数据并与行业对标：\n\n${JSON.stringify(storeData, null, 2)}` },
      ]);

      result = this.parseAiJsonResponse(aiResponse.content);
    } catch (error) {
      this.logger.warn(`AI 对标分析生成失败，使用降级方案: ${error.message}`);
      result = this.getFallbackBenchmark(storeRevenue, traffic, avgRating, avgOrderValue);
    }

    return {
      ...result,
      generatedAt: new Date(),
    };
  }

  // ==================== 客户流失预警（兼容旧版） ====================

  async getChurnRiskList(query: QueryChurnRiskDto): Promise<ChurnRiskListResponseDto> {
    const { riskLevel, followUpStatus, page = 1, pageSize = 20 } = query;
    const where: Prisma.ChurnRiskWhereInput = {};

    if (riskLevel) where.riskLevel = riskLevel;
    if (followUpStatus) where.followUpStatus = followUpStatus;

    const [list, total] = await Promise.all([
      this.prisma.churnRisk.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { riskScore: 'desc' },
      }),
      this.prisma.churnRisk.count({ where }),
    ]);

    const highRiskCount = await this.prisma.churnRisk.count({
      where: { riskLevel: { in: ['HIGH', 'CRITICAL'] } },
    });

    return { list, total, highRiskCount, page, pageSize };
  }

  async assignChurnRisk(id: string, dto: AssignChurnRiskDto): Promise<{ success: boolean }> {
    const existing = await this.prisma.churnRisk.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`流失风险记录不存在: ${id}`);
    }

    await this.prisma.churnRisk.update({
      where: { id },
      data: {
        assignedTo: dto.assignedTo,
        followUpStatus: 'ASSIGNED',
      },
    });

    return { success: true };
  }

  async calculateChurnRisk(clientId?: string): Promise<{ count: number }> {
    const where: Prisma.ClientWhereInput = {};
    if (clientId) where.id = clientId;

    const clients = await this.prisma.client.findMany({
      where,
      include: { bookings: { orderBy: { scheduledAt: 'desc' }, take: 1 } },
    });

    let count = 0;
    for (const client of clients) {
      const lastVisit = client.bookings[0]?.scheduledAt;
      const lastVisitDays = lastVisit
        ? Math.floor((Date.now() - lastVisit.getTime()) / (1000 * 60 * 60 * 24))
        : 999;

      const surveys = await this.prisma.survey.findMany({
        where: { clientId: client.id },
      });
      const avgSatisfaction = surveys.length > 0
        ? surveys.reduce((s, r) => s + r.rating, 0) / surveys.length
        : 3;

      const bookingsLast3Months = await this.prisma.booking.count({
        where: {
          clientId: client.id,
          scheduledAt: { gte: new Date(Date.now() - 90 * 86400000) },
        },
      });
      const visitFrequency = bookingsLast3Months / 3;

      const riskScore = Math.min(100, Math.round(
        lastVisitDays * 2 +
        Math.max(0, (10 - visitFrequency)) * 5 +
        Math.max(0, (5 - avgSatisfaction)) * 8,
      ));

      let riskLevel: string;
      let aiTag: string;
      if (riskScore >= 80) {
        riskLevel = 'CRITICAL';
        aiTag = '极高流失风险';
      } else if (riskScore >= 60) {
        riskLevel = 'HIGH';
        aiTag = '高流失风险';
      } else if (riskScore >= 40) {
        riskLevel = 'MEDIUM';
        aiTag = '中流失风险';
      } else {
        riskLevel = 'LOW';
        aiTag = '低流失风险';
      }

      const recoveryStrategy = this.generateRecoveryStrategy(riskScore, lastVisitDays, visitFrequency, avgSatisfaction);

      await this.prisma.churnRisk.upsert({
        where: { clientId: client.id },
        update: {
          riskScore,
          riskLevel,
          lastVisitDays,
          visitFrequency: new Prisma.Decimal(visitFrequency),
          avgSatisfaction: new Prisma.Decimal(avgSatisfaction),
          aiTag,
          recoveryStrategy: recoveryStrategy as any,
        },
        create: {
          id: crypto.randomUUID(),
          client: { connect: { id: client.id } },
          riskScore,
          riskLevel,
          lastVisitDays,
          visitFrequency: new Prisma.Decimal(visitFrequency),
          avgSatisfaction: new Prisma.Decimal(avgSatisfaction),
          aiTag,
          recoveryStrategy: recoveryStrategy as any,
          followUpStatus: 'PENDING',
        },
      });

      count++;
    }

    return { count };
  }

  // ==================== 行业对标（兼容旧版） ====================

  async getBenchmark(): Promise<AiBenchmarkResponseDto> {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    const revenueAgg = await this.prisma.booking.aggregate({
      where: {
        scheduledAt: { gte: monthStart, lte: monthEnd },
        status: 'COMPLETED',
      },
      _sum: { totalPrice: true },
    });
    const storeRevenue = Number(revenueAgg._sum.totalPrice || 0);

    const traffic = await this.prisma.booking.count({
      where: { scheduledAt: { gte: monthStart, lte: monthEnd } },
    });

    const surveys = await this.prisma.survey.findMany({
      where: { createdAt: { gte: monthStart, lte: monthEnd } },
    });
    const avgRating = surveys.length > 0
      ? Math.round(surveys.reduce((s, r) => s + r.rating, 0) / surveys.length * 10) / 10
      : 0;

    const completedBookings = await this.prisma.booking.count({
      where: { scheduledAt: { gte: monthStart, lte: monthEnd }, status: 'COMPLETED' },
    });
    const avgOrderValue = completedBookings > 0 ? Math.round((storeRevenue / completedBookings) * 100) / 100 : 0;

    const metrics: BenchmarkMetricDto[] = [
      {
        name: '月营业收入',
        storeValue: storeRevenue,
        industryAvg: 120000,
        industryTop10: 300000,
        percentile: storeRevenue > 200000 ? 90 : storeRevenue > 120000 ? 65 : storeRevenue > 60000 ? 40 : 20,
        gap: storeRevenue > 120000 ? '高于行业均值' : '低于行业均值，有提升空间',
      },
      {
        name: '月客流量',
        storeValue: traffic,
        industryAvg: 400,
        industryTop10: 1000,
        percentile: traffic > 800 ? 90 : traffic > 400 ? 65 : traffic > 200 ? 40 : 20,
      },
      {
        name: '客户满意度',
        storeValue: avgRating,
        industryAvg: 4.2,
        industryTop10: 4.8,
        percentile: avgRating > 4.5 ? 90 : avgRating > 4.2 ? 65 : avgRating > 3.8 ? 40 : 20,
      },
      {
        name: '平均客单价',
        storeValue: avgOrderValue,
        industryAvg: 280,
        industryTop10: 500,
        percentile: avgOrderValue > 400 ? 90 : avgOrderValue > 280 ? 65 : avgOrderValue > 180 ? 40 : 20,
      },
      {
        name: '复购率',
        storeValue: 45,
        industryAvg: 40,
        industryTop10: 65,
        percentile: 55,
        gap: '复购率高于行业均值，客户粘性良好',
      },
    ];

    const overallScore = Math.round(
      metrics.reduce((sum, m) => sum + (m.percentile || 50), 0) / metrics.length,
    );

    return {
      metrics,
      overallScore,
      strengths: metrics.filter(m => (m.percentile || 0) > 60).map(m => m.name),
      weaknesses: metrics.filter(m => (m.percentile || 0) < 50).map(m => m.name),
      generatedAt: new Date(),
    };
  }

  // ==================== 竞品动态（兼容旧版） ====================

  async getCompetitors(): Promise<AiCompetitorsResponseDto> {
    const activities: CompetitorActivityDto[] = [
      {
        title: '附近新开美容院推出首单5折优惠',
        description: '距离本店1.2公里的「悦美护肤中心」本周开业，推出新客首单5折及会员卡充值送活动，主打高端护肤项目。',
        type: '价格战',
        impact: '可能分流部分价格敏感型客户，对新客获取造成压力',
        recommendation: '强化老客维护，推出会员专属福利，避免直接价格战',
      },
      {
        title: '行业头部品牌推出AI皮肤检测服务',
        description: '某头部美容连锁引入AI皮肤检测设备，提供个性化护肤方案，在社交媒体引发关注。',
        type: '技术升级',
        impact: '可能提升客户对科技化服务的期待',
        recommendation: '评估引入智能设备可行性，强调本店手工服务差异化优势',
      },
      {
        title: '春季护肤节促销活动密集',
        description: '周边3公里内多家门店推出春季焕肤套餐，均价下降15-20%。',
        type: '促销活动',
        impact: '短期可能影响客单价',
        recommendation: '推出差异化高价值项目，强调服务品质而非价格',
      },
    ];

    return {
      activities,
      marketTrend: '春季美容市场整体活跃，促销活动频繁，客户对服务品质要求持续提升。科技化、个性化服务成为行业趋势。',
      impactAssessment: '中短期竞争压力增加，但本店在客户满意度和复购率方面有优势，需警惕价格敏感客户流失。',
      strategies: [
        '强化会员体系，提升客户忠诚度',
        '推出春季限定高价值套餐',
        '加强社交媒体营销，提升品牌曝光',
        '关注竞品动态，及时调整策略',
      ],
      generatedAt: new Date(),
    };
  }

  // ==================== 聊天记录（兼容旧版） ====================

  async getChatHistory(sessionId: string): Promise<AiChatHistoryResponseDto> {
    const messages = await this.prisma.aiChat.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'asc' },
    });

    return {
      sessionId,
      messages: messages.map(m => ({
        id: m.id,
        role: m.role,
        content: m.content,
        metadata: m.metadata,
        createdAt: m.createdAt,
      })),
      total: messages.length,
    };
  }

  // ==================== AI 决策建议（兼容旧版） ====================

  async getDecisions(): Promise<AiDecisionListResponseDto> {
    const [list, total, pendingCount, pushedCount, executedCount] = await Promise.all([
      this.prisma.aiDecision.findMany({
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
      this.prisma.aiDecision.count(),
      this.prisma.aiDecision.count({ where: { status: 'NEW' } }),
      this.prisma.aiDecision.count({ where: { status: 'PUSHED' } }),
      this.prisma.aiDecision.count({ where: { status: 'EXECUTED' } }),
    ]);

    return { list, total, pendingCount, pushedCount, executedCount, page: 1, pageSize: 50 };
  }

  async pushDecision(id: string, _dto?: PushDecisionDto): Promise<PushDecisionResponseDto> {
    const existing = await this.prisma.aiDecision.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`决策建议不存在: ${id}`);
    }

    const updated = await this.prisma.aiDecision.update({
      where: { id },
      data: {
        status: 'PUSHED',
        pushedAt: new Date(),
      },
    });

    return {
      id: updated.id,
      status: updated.status,
      pushedAt: updated.pushedAt!,
    };
  }

  async trackDecision(id: string, dto: TrackDecisionDto): Promise<TrackDecisionResponseDto> {
    const existing = await this.prisma.aiDecision.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`决策建议不存在: ${id}`);
    }

    const updated = await this.prisma.aiDecision.update({
      where: { id },
      data: {
        status: dto.executionStatus || existing.status,
        effectiveness: dto.effectiveness as any,
        ...(dto.executionStatus === 'EXECUTED' ? { executedAt: new Date() } : {}),
      },
    });

    return {
      id: updated.id,
      status: updated.status,
      effectiveness: updated.effectiveness,
    };
  }

  // ==================== 私有工具方法 ====================

  private generateFocusAreas(
    revenueChange: number,
    trafficChange: number,
    avgRating: number,
    churnRate: number,
    profitMargin: number,
  ): string[] {
    const areas: string[] = [];
    if (revenueChange < 0) areas.push('提升业绩：检查服务项目定价和促销策略');
    if (trafficChange < 0) areas.push('增加客流：加大线上引流和会员转介绍活动');
    if (avgRating < 4.5) areas.push('提升满意度：加强服务培训和客户反馈跟进');
    if (churnRate > 15) areas.push('降低流失：启动高风险客户挽回计划');
    if (profitMargin < 20) areas.push('优化利润：控制人力成本或提升客单价');
    if (areas.length === 0) areas.push('保持当前经营策略，关注市场变化');
    return areas;
  }

  private generateDailyBriefing(kpi: AiDashboardResponseDto, _now: Date): AiBriefingSectionDto[] {
    return [
      {
        title: '今日经营概况',
        content: `今日门店经营${kpi.healthLevel}。整体健康评分${kpi.healthScore}分。${kpi.cards[0].trend === 'up' ? '业绩呈上升趋势' : '业绩需关注'}，客流量${kpi.cards[1].trend === 'up' ? '稳定增长' : '有所下滑'}。`,
      },
      {
        title: '关键指标解读',
        content: `本月业绩${kpi.cards[0].value}元，${kpi.cards[0].changePercent && kpi.cards[0].changePercent > 0 ? '环比增长' + kpi.cards[0].changePercent + '%' : '环比有所下滑'}。客户满意度${kpi.cards[3].value}分，${Number(kpi.cards[3].value) >= 4.5 ? '表现优秀' : '仍有提升空间'}。流失风险客户占比${kpi.cards[4].value}%，${Number(kpi.cards[4].value) > 20 ? '处于较高水平' : '处于可控范围'}。`,
      },
      {
        title: 'AI 建议',
        content: kpi.focusAreas.join('；'),
      },
    ];
  }

  private generateWeeklyBriefing(kpi: AiDashboardResponseDto, _now: Date): AiBriefingSectionDto[] {
    return [
      {
        title: '本周经营总结',
        content: `本周门店整体经营${kpi.healthLevel}，健康评分${kpi.healthScore}分。业绩${kpi.cards[0].trend === 'up' ? '呈上升态势' : '面临一定压力'}，客流${kpi.cards[1].trend === 'up' ? '稳步增长' : '需要关注'}。新增客户${kpi.cards[2].value}人，${kpi.cards[2].trend === 'up' ? '获客效果良好' : '获客渠道需优化'}。`,
      },
      {
        title: '趋势分析',
        content: `对比上周，业绩变化${kpi.cards[0].changePercent || 0}%，客流变化${kpi.cards[1].changePercent || 0}%。整体趋势${kpi.cards[0].trend === 'up' && kpi.cards[1].trend === 'up' ? '向好' : '需要警惕'}。客户满意度${kpi.cards[3].value}分，${Number(kpi.cards[3].value) >= 4.5 ? '维持在优秀水平' : '建议加强服务质量管控'}。`,
      },
      {
        title: '下周重点工作',
        content: kpi.focusAreas.join('；'),
      },
    ];
  }

  private generateMonthlyBriefing(kpi: AiDashboardResponseDto, now: Date): AiBriefingSectionDto[] {
    return [
      {
        title: `${now.getMonth() + 1}月经营总结`,
        content: `本月门店经营${kpi.healthLevel}，健康评分${kpi.healthScore}分。实现营业收入${kpi.cards[0].value}元，${kpi.cards[0].changePercent && kpi.cards[0].changePercent > 0 ? '环比增长' + kpi.cards[0].changePercent + '%' : '环比有所下降'}。服务客户${kpi.cards[1].value}人次，新增会员${kpi.cards[2].value}人。`,
      },
      {
        title: '经营质量分析',
        content: `客户满意度评分${kpi.cards[3].value}分，${Number(kpi.cards[3].value) >= 4.5 ? '高于行业平均水平' : '低于行业平均水平，需重点改进'}。预估利润率${kpi.cards[5].value}%，${Number(kpi.cards[5].value) > 30 ? '盈利能力优秀' : Number(kpi.cards[5].value) > 15 ? '盈利能力良好' : '盈利能力较弱，需优化成本结构'}。高风险流失客户占比${kpi.cards[4].value}%。`,
      },
      {
        title: '下月经营建议',
        content: kpi.focusAreas.join('；'),
      },
    ];
  }

  private generateRecoveryStrategy(
    _riskScore: number,
    lastVisitDays: number,
    visitFrequency: number,
    avgSatisfaction: number,
  ): any {
    const actions: string[] = [];

    if (lastVisitDays > 60) {
      actions.push('发送专属关怀短信/微信，附带优惠券');
    }
    if (visitFrequency < 2) {
      actions.push('推荐适合的套餐卡，提升到店频率');
    }
    if (avgSatisfaction < 4) {
      actions.push('安排资深美容师一对一服务，提升体验');
    }
    if (actions.length === 0) {
      actions.push('定期推送新品和优惠活动信息');
    }

    return {
      urgency: lastVisitDays > 90 ? '紧急' : lastVisitDays > 60 ? '高' : '中',
      recommendedChannel: lastVisitDays > 60 ? '电话+微信' : '微信推送',
      incentive: lastVisitDays > 90 ? '免费体验券+项目7折' : '项目8折+赠品',
      actions,
      followUpDays: lastVisitDays > 90 ? 3 : 7,
    };
  }

  private getWeekNumber(date: Date): number {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil(((Number(d) - Number(yearStart)) / 86400000 + 1) / 7);
  }

  // ==================== AI 响应解析和降级方法 ====================

  /**
   * 解析 AI 返回的 JSON 响应
   */
  private parseAiJsonResponse<T>(content: string): T {
    // 尝试从 markdown 代码块中提取 JSON
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    const jsonStr = jsonMatch ? jsonMatch[1] : content;

    try {
      return JSON.parse(jsonStr) as T;
    } catch {
      // 如果直接解析失败，尝试提取 JSON 对象
      const objectMatch = jsonStr.match(/\{[\s\S]*\}/);
      if (objectMatch) {
        return JSON.parse(objectMatch[0]) as T;
      }
      throw new Error('无法解析 AI 响应为 JSON');
    }
  }

  /**
   * 解析聊天格式的 AI 响应
   */
  private parseChatResponse(content: string): {
    conclusion: string;
    reason: string;
    actions: string[];
  } {
    const conclusionMatch = content.match(/【结论】\s*(.+?)(?=【原因】|$)/s);
    const reasonMatch = content.match(/【原因】\s*(.+?)(?=【3条落地动作】|$)/s);
    const actionsMatch = content.match(/【3条落地动作】\s*([\s\S]+)/);

    const conclusion = conclusionMatch ? conclusionMatch[1].trim() : content.substring(0, 100);
    const reason = reasonMatch ? reasonMatch[1].trim() : '';

    const actions: string[] = [];
    if (actionsMatch) {
      const actionLines = actionsMatch[1].split('\n').filter(l => l.trim());
      for (const line of actionLines) {
        const cleaned = line.replace(/^\d+\.\s*/, '').trim();
        if (cleaned) actions.push(cleaned);
      }
    }

    // 如果解析失败，使用整体内容
    if (actions.length === 0) {
      actions.push('建议进一步分析门店数据，制定针对性方案');
    }

    return { conclusion, reason, actions };
  }

  /**
   * 构建门店数据上下文（用于 AI 问答）
   */
  private async buildStoreContext(): Promise<string> {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    const [revenueAgg, traffic, clientCount, highRiskCount, employeeCount] = await Promise.all([
      this.prisma.booking.aggregate({
        where: { scheduledAt: { gte: monthStart, lte: monthEnd }, status: 'COMPLETED' },
        _sum: { totalPrice: true },
      }),
      this.prisma.booking.count({ where: { scheduledAt: { gte: monthStart, lte: monthEnd } } }),
      this.prisma.client.count(),
      this.prisma.churnRisk.count({ where: { riskLevel: { in: ['HIGH', 'CRITICAL'] } } }),
      this.prisma.employee.count({ where: { status: 'ACTIVE' } }),
    ]);

    return `本月营收: ¥${Number(revenueAgg._sum.totalPrice || 0)}; 客流量: ${traffic}人次; 客户总数: ${clientCount}人; 高风险流失客户: ${highRiskCount}人; 在职员工: ${employeeCount}人`;
  }

  /**
   * 经营简报降级方案
   */
  private getFallbackBriefing(dashboard: AiDashboardResponseDto): BusinessBriefingResult {
    return {
      summary: `本月经营${dashboard.healthLevel}。整体健康评分${dashboard.healthScore}分。`,
      highlights: ['客户满意度保持稳定', '服务质量持续优化'],
      problems: dashboard.focusAreas.slice(0, 3),
      churnWarnings: [],
      growthPoints: ['优化高价值项目推广', '加强会员转介绍活动'],
      suggestions: dashboard.focusAreas,
    };
  }

  /**
   * 流失分析降级方案
   */
  private getFallbackChurnAnalysis(
    clientName: string,
    lastVisitDays: number,
    visitFrequency: number,
    avgSatisfaction: number,
  ): ChurnAnalysisResult {
    return {
      riskLevel: lastVisitDays > 90 ? '极高' : lastVisitDays > 60 ? '高' : '中',
      riskScore: Math.min(100, lastVisitDays * 2),
      analysis: `${clientName}已${lastVisitDays}天未到店，近期消费频次下降至${visitFrequency.toFixed(1)}次/月，满意度${avgSatisfaction}分。存在流失风险，建议立即启动挽回措施。`,
      recoveryStrategy: {
        coupon: {
          type: '专享体验券',
          value: '面部深层护理5折券',
          validityDays: 14,
          channel: '微信推送',
        },
        service: {
          recommendedProject: '面部深层清洁+补水',
          beautician: '安排资深美容师',
          specialArrangement: 'VIP包间服务',
        },
        script: {
          opening: `${clientName}您好，好久不见了，特别想念您！`,
          painPoint: '最近换季皮肤容易干燥，我们准备了专属护理方案',
          closing: '您看这周方便过来吗？我帮您预留最好的时段',
          followUp: '3天后未回复再次电话跟进',
        },
        timeline: [
          { day: 1, action: '微信推送专享券+关怀消息' },
          { day: 3, action: '电话回访' },
          { day: 7, action: '短信提醒优惠券即将到期' },
          { day: 14, action: '最后提醒+升级优惠' },
        ],
      },
    };
  }

  /**
   * 行业对标降级方案
   */
  private getFallbackBenchmark(
    storeRevenue: number,
    traffic: number,
    avgRating: number,
    avgOrderValue: number,
  ) {
    return {
      overallScore: 60,
      percentile: '中等水平',
      comparison: [
        { metric: '月均营收', store: `¥${storeRevenue}`, industry: '¥150,000', top10: '¥380,000', percentile: storeRevenue > 150000 ? 65 : 40 },
        { metric: '月客流量', store: `${traffic}人`, industry: '400人', top10: '1000人', percentile: traffic > 400 ? 65 : 40 },
        { metric: '客户满意度', store: `${avgRating}分`, industry: '4.2分', top10: '4.9分', percentile: avgRating > 4.2 ? 70 : 40 },
        { metric: '平均客单价', store: `¥${avgOrderValue}`, industry: '¥260', top10: '¥520', percentile: avgOrderValue > 260 ? 55 : 35 },
      ],
      strengths: avgRating > 4.2 ? ['客户满意度高于行业均值'] : [],
      weaknesses: storeRevenue < 150000 ? ['营收低于行业均值'] : [],
      actionPlan: ['提升高价值项目占比', '优化客户留存策略'],
    };
  }
}
