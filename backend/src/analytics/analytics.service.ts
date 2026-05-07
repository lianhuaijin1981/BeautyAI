import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '@prisma/client';
import { QueryAnalyticsDto, AnalyticsTimeRange, AnalyticsGroupBy } from './dto/query-analytics.dto';
import {
  DashboardKpiResponseDto,
  TopServiceDto,
  TrafficAnalysisResponseDto,
  TrafficDataPointDto,
  RevenueAnalysisResponseDto,
  RevenueDataPointDto,
  EfficiencyAnalysisResponseDto,
  EfficiencyMetricDto,
  SatisfactionResponseDto,
  SatisfactionDimensionDto,
  CustomerAnalysisResponseDto,
  CustomerTrendPointDto,
  CustomerSegmentDto,
  ExportResponseDto,
} from './dto/analytics.response.dto';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * 仪表盘 KPI
   * 今日预约数、本月客流量、总业绩、新增客户、复购率、平均客单价
   */
  async getDashboardKpi(): Promise<DashboardKpiResponseDto> {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

    // 今日预约数
    const todayBookings = await this.prisma.booking.count({
      where: { scheduledAt: { gte: todayStart, lte: todayEnd } },
    });
    const yesterdayBookings = await this.prisma.booking.count({
      where: {
        scheduledAt: {
          gte: new Date(todayStart.getTime() - 86400000),
          lte: new Date(todayEnd.getTime() - 86400000),
        },
      },
    });
    const bookingChange = yesterdayBookings > 0
      ? Math.round(((todayBookings - yesterdayBookings) / yesterdayBookings) * 100)
      : 0;

    // 本月客流量
    const monthlyTraffic = await this.prisma.booking.count({
      where: { scheduledAt: { gte: monthStart, lte: monthEnd } },
    });
    const lastMonthTraffic = await this.prisma.booking.count({
      where: { scheduledAt: { gte: lastMonthStart, lte: lastMonthEnd } },
    });
    const trafficChange = lastMonthTraffic > 0
      ? Math.round(((monthlyTraffic - lastMonthTraffic) / lastMonthTraffic) * 100)
      : 0;

    // 总业绩（本月）
    const revenueAgg = await this.prisma.booking.aggregate({
      where: {
        scheduledAt: { gte: monthStart, lte: monthEnd },
        status: 'COMPLETED',
      },
      _sum: { totalPrice: true },
    });
    const totalRevenue = Number(revenueAgg._sum.totalPrice || 0);

    const lastRevenueAgg = await this.prisma.booking.aggregate({
      where: {
        scheduledAt: { gte: lastMonthStart, lte: lastMonthEnd },
        status: 'COMPLETED',
      },
      _sum: { totalPrice: true },
    });
    const lastTotalRevenue = Number(lastRevenueAgg._sum.totalPrice || 0);
    const revenueChange = lastTotalRevenue > 0
      ? Math.round(((totalRevenue - lastTotalRevenue) / lastTotalRevenue) * 100)
      : 0;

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

    // 复购率
    const allClients = await this.prisma.client.count();
    const multiVisitClients = await this.prisma.client.count({
      where: { visitCount: { gt: 1 } },
    });
    const repurchaseRate = allClients > 0
      ? Math.round((multiVisitClients / allClients) * 100)
      : 0;

    // 平均客单价
    const completedBookings = await this.prisma.booking.count({
      where: { status: 'COMPLETED' },
    });
    const avgOrderValue = completedBookings > 0
      ? Math.round((totalRevenue / completedBookings) * 100) / 100
      : 0;

    return {
      todayBookings: {
        title: '今日预约数',
        value: todayBookings,
        changePercent: bookingChange,
        trend: bookingChange >= 0 ? 'up' : 'down',
      },
      monthlyTraffic: {
        title: '本月客流量',
        value: monthlyTraffic,
        changePercent: trafficChange,
        trend: trafficChange >= 0 ? 'up' : 'down',
      },
      totalRevenue: {
        title: '本月总业绩',
        value: totalRevenue,
        changePercent: revenueChange,
        trend: revenueChange >= 0 ? 'up' : 'down',
        unit: '元',
      },
      newCustomers: {
        title: '本月新增客户',
        value: newCustomers,
        changePercent: customerChange,
        trend: customerChange >= 0 ? 'up' : 'down',
      },
      repurchaseRate: {
        title: '复购率',
        value: repurchaseRate,
        unit: '%',
      },
      avgOrderValue: {
        title: '平均客单价',
        value: avgOrderValue,
        unit: '元',
      },
    };
  }

  /**
   * 热门项目 TOP5
   */
  async getTopServices(range?: AnalyticsTimeRange): Promise<TopServiceDto[]> {
    const { startDate, endDate } = this.getDateRange(range || AnalyticsTimeRange.MONTH);

    const bookings = await this.prisma.booking.findMany({
      where: {
        scheduledAt: { gte: startDate, lte: endDate },
        status: 'COMPLETED',
      },
      include: { items: { include: { service: true } } },
    });

    const serviceMap = new Map<string, {
      serviceId: string; serviceName: string; bookings: number; revenue: number; ratings: number[];
    }>();

    for (const bk of bookings) {
      for (const item of bk.items) {
        const sid = item.serviceId;
        const existing = serviceMap.get(sid);
        if (existing) {
          existing.bookings += 1;
          existing.revenue += Number(item.price || 0);
        } else {
          serviceMap.set(sid, {
            serviceId: sid,
            serviceName: item.service.name,
            bookings: 1,
            revenue: Number(item.price || 0),
            ratings: [],
          });
        }
      }
    }

    // 获取评分
    for (const [, svc] of serviceMap) {
      const surveys = await this.prisma.survey.findMany({
        where: {
          createdAt: { gte: startDate, lte: endDate },
        },
        take: 100,
      });
      const avgRating = surveys.length > 0
        ? Math.round(surveys.reduce((s, r) => s + r.rating, 0) / surveys.length * 10) / 10
        : 5;
      svc.ratings = [avgRating];
    }

    const sorted = Array.from(serviceMap.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    return sorted.map((s, i) => ({
      rank: i + 1,
      serviceId: s.serviceId,
      serviceName: s.serviceName,
      bookings: s.bookings,
      revenue: Math.round(s.revenue * 100) / 100,
      rating: s.ratings[0] || 5,
    }));
  }

  /**
   * 客流分析
   */
  async getTrafficAnalysis(query: QueryAnalyticsDto): Promise<TrafficAnalysisResponseDto> {
    const { range = AnalyticsTimeRange.MONTH, groupBy = AnalyticsGroupBy.DAY } = query;
    const { startDate, endDate } = this.getDateRange(range, query.startDate, query.endDate);

    const bookings = await this.prisma.booking.findMany({
      where: { scheduledAt: { gte: startDate, lte: endDate } },
      include: { client: true },
      orderBy: { scheduledAt: 'asc' },
    });

    // 按日期分组
    const dateMap = new Map<string, { count: number; newCustomers: number; returningCustomers: number }>();
    const hourMap = new Map<number, number>();

    for (const bk of bookings) {
      const date = this.formatDateLabel(bk.scheduledAt, groupBy);
      const existing = dateMap.get(date) || { count: 0, newCustomers: 0, returningCustomers: 0 };
      existing.count += 1;

      const clientVisitCount = (bk.client as any)?.visitCount || 1;
      if (clientVisitCount <= 1) {
        existing.newCustomers += 1;
      } else {
        existing.returningCustomers += 1;
      }

      dateMap.set(date, existing);

      // 高峰时段统计
      const hour = bk.scheduledAt.getHours();
      hourMap.set(hour, (hourMap.get(hour) || 0) + 1);
    }

    const data: TrafficDataPointDto[] = Array.from(dateMap.entries())
      .map(([label, v]) => ({
        label,
        count: v.count,
        newCustomers: v.newCustomers,
        returningCustomers: v.returningCustomers,
      }));

    const totalTraffic = bookings.length;
    const totalNew = data.reduce((s, d) => s + (d.newCustomers || 0), 0);
    const newCustomerRatio = totalTraffic > 0 ? Math.round((totalNew / totalTraffic) * 100) : 0;

    // 复购率
    const allClients = await this.prisma.client.count();
    const multiVisitClients = await this.prisma.client.count({ where: { visitCount: { gt: 1 } } });
    const repurchaseRate = allClients > 0 ? Math.round((multiVisitClients / allClients) * 100) : 0;

    // 高峰时段（取前3）
    const peakHours = Array.from(hourMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([h]) => `${String(h).padStart(2, '0')}:00`);

    return {
      granularity: groupBy,
      data,
      totalTraffic,
      newCustomerRatio,
      repurchaseRate,
      peakHours,
    };
  }

  /**
   * 业绩分析
   */
  async getRevenueAnalysis(query: QueryAnalyticsDto): Promise<RevenueAnalysisResponseDto> {
    const { range = AnalyticsTimeRange.MONTH, groupBy = AnalyticsGroupBy.DAY, beauticianId } = query;
    const { startDate, endDate } = this.getDateRange(range, query.startDate, query.endDate);

    const where: Prisma.BookingWhereInput = {
      scheduledAt: { gte: startDate, lte: endDate },
      status: 'COMPLETED',
    };
    if (beauticianId) where.beauticianId = beauticianId;

    const bookings = await this.prisma.booking.findMany({
      where,
      include: { items: { include: { service: true } }, beautician: true },
      orderBy: { scheduledAt: 'asc' },
    });

    // 按日期分组
    const dateMap = new Map<string, number>();
    const serviceMap = new Map<string, number>();
    const beauticianMap = new Map<string, { revenue: number; name: string }>();
    let totalRevenue = 0;

    for (const bk of bookings) {
      const date = this.formatDateLabel(bk.scheduledAt, groupBy);
      const bookingRevenue = Number(bk.totalPrice || 0);
      totalRevenue += bookingRevenue;
      dateMap.set(date, (dateMap.get(date) || 0) + bookingRevenue);

      for (const item of bk.items) {
        const sname = item.service.name;
        serviceMap.set(sname, (serviceMap.get(sname) || 0) + Number(item.price || 0));
      }

      const bName = (bk.beautician as any)?.name || '未知';
      const bId = bk.beauticianId;
      const existing = beauticianMap.get(bId) || { revenue: 0, name: bName };
      existing.revenue += bookingRevenue;
      beauticianMap.set(bId, existing);
    }

    const data: RevenueDataPointDto[] = Array.from(dateMap.entries())
      .map(([label, revenue]) => ({ label, revenue: Math.round(revenue * 100) / 100 }));

    const byService: RevenueDataPointDto[] = Array.from(serviceMap.entries())
      .map(([label, revenue]) => ({ label, revenue: Math.round(revenue * 100) / 100 }));

    const byBeautician: RevenueDataPointDto[] = Array.from(beauticianMap.entries())
      .map(([beauticianId, v]) => ({
        label: v.name,
        beauticianId,
        beauticianName: v.name,
        revenue: Math.round(v.revenue * 100) / 100,
      }));

    return {
      granularity: groupBy,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      data,
      byService,
      byBeautician,
    };
  }

  /**
   * 运营效率
   */
  async getEfficiencyAnalysis(query: QueryAnalyticsDto): Promise<EfficiencyAnalysisResponseDto> {
    const { range = AnalyticsTimeRange.MONTH } = query;
    const { startDate, endDate } = this.getDateRange(range, query.startDate, query.endDate);

    // 预约总数
    const totalBookings = await this.prisma.booking.count({
      where: { scheduledAt: { gte: startDate, lte: endDate } },
    });

    // 已完成预约
    const completedBookings = await this.prisma.booking.count({
      where: {
        scheduledAt: { gte: startDate, lte: endDate },
        status: 'COMPLETED',
      },
    });

    // 已取消预约
    const cancelledBookings = await this.prisma.booking.count({
      where: {
        scheduledAt: { gte: startDate, lte: endDate },
        status: 'CANCELLED',
      },
    });

    // 预约转化率 = 完成 / (完成 + 取消)
    const conversionDenominator = completedBookings + cancelledBookings;
    const bookingConversion = conversionDenominator > 0
      ? Math.round((completedBookings / conversionDenominator) * 100)
      : 0;

    // 核销率（使用到店状态）
    const verifiedBookings = await this.prisma.booking.count({
      where: {
        scheduledAt: { gte: startDate, lte: endDate },
        status: { in: ['COMPLETED', 'IN_SERVICE'] },
      },
    });
    const verificationRate = totalBookings > 0
      ? Math.round((verifiedBookings / totalBookings) * 100)
      : 0;

    // 美容师人数
    const beauticianCount = await this.prisma.user.count({ where: { role: 'BEAUTICIAN' } });

    // 人均服务单数
    const avgServicePerCapita = beauticianCount > 0
      ? Math.round((completedBookings / beauticianCount) * 100) / 100
      : 0;

    // 平均消费
    const revenueAgg = await this.prisma.booking.aggregate({
      where: {
        scheduledAt: { gte: startDate, lte: endDate },
        status: 'COMPLETED',
      },
      _sum: { totalPrice: true },
    });
    const totalRevenue = Number(revenueAgg._sum.totalPrice || 0);
    const avgConsumption = completedBookings > 0
      ? Math.round((totalRevenue / completedBookings) * 100) / 100
      : 0;

    return {
      bookingConversion: {
        name: '预约转化率',
        value: bookingConversion,
        target: 85,
        unit: '%',
      },
      verificationRate: {
        name: '核销率',
        value: verificationRate,
        target: 90,
        unit: '%',
      },
      avgServicePerCapita: {
        name: '人均服务单数',
        value: avgServicePerCapita,
        target: 50,
        unit: '单',
      },
      avgConsumption: {
        name: '平均消费',
        value: avgConsumption,
        target: 300,
        unit: '元',
      },
      metrics: [
        { name: '预约转化率', value: bookingConversion, target: 85, unit: '%' },
        { name: '核销率', value: verificationRate, target: 90, unit: '%' },
        { name: '人均服务单数', value: avgServicePerCapita, target: 50, unit: '单' },
        { name: '平均消费', value: avgConsumption, target: 300, unit: '元' },
        { name: '总预约数', value: totalBookings, unit: '单' },
        { name: '已完成', value: completedBookings, unit: '单' },
      ],
    };
  }

  /**
   * 满意度统计
   */
  async getSatisfactionAnalysis(query: QueryAnalyticsDto): Promise<SatisfactionResponseDto> {
    const { range = AnalyticsTimeRange.MONTH } = query;
    const { startDate, endDate } = this.getDateRange(range, query.startDate, query.endDate);

    const surveys = await this.prisma.survey.findMany({
      where: { createdAt: { gte: startDate, lte: endDate } },
    });

    const totalSurveys = surveys.length;
    const overallRating = totalSurveys > 0
      ? Math.round(surveys.reduce((s, r) => s + r.rating, 0) / totalSurveys * 10) / 10
      : 0;

    // 评分分布
    const ratingDistribution: Record<string, number> = { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 };
    for (const s of surveys) {
      ratingDistribution[String(s.rating)] = (ratingDistribution[String(s.rating)] || 0) + 1;
    }

    // 各维度评分（从分类数据中提取）
    const dimensions: SatisfactionDimensionDto[] = [];
    const categoryScores = new Map<string, { total: number; count: number }>();

    for (const s of surveys) {
      const categories = s.categories as Record<string, number> || {};
      for (const [cat, score] of Object.entries(categories)) {
        const existing = categoryScores.get(cat) || { total: 0, count: 0 };
        existing.total += Number(score);
        existing.count += 1;
        categoryScores.set(cat, existing);
      }
    }

    if (categoryScores.size === 0) {
      // 使用默认维度
      dimensions.push({ name: '服务态度', score: overallRating, count: totalSurveys });
      dimensions.push({ name: '专业技能', score: overallRating, count: totalSurveys });
      dimensions.push({ name: '环境卫生', score: overallRating, count: totalSurveys });
      dimensions.push({ name: '性价比', score: overallRating, count: totalSurveys });
    } else {
      for (const [name, v] of categoryScores) {
        dimensions.push({
          name,
          score: Math.round((v.total / v.count) * 10) / 10,
          count: v.count,
        });
      }
    }

    return {
      overallRating,
      totalSurveys,
      dimensions,
      ratingDistribution,
    };
  }

  /**
   * 客户分析
   */
  async getCustomerAnalysis(query: QueryAnalyticsDto): Promise<CustomerAnalysisResponseDto> {
    const { range = AnalyticsTimeRange.MONTH } = query;
    const { startDate, endDate } = this.getDateRange(range, query.startDate, query.endDate);

    // 新增趋势 - 按天统计
    const newClients = await this.prisma.client.findMany({
      where: { createdAt: { gte: startDate, lte: endDate } },
      orderBy: { createdAt: 'asc' },
    });

    const dailyNewMap = new Map<string, number>();
    for (const c of newClients) {
      const date = this.formatDateLabel(c.createdAt, AnalyticsGroupBy.DAY);
      dailyNewMap.set(date, (dailyNewMap.get(date) || 0) + 1);
    }

    const newTrend: CustomerTrendPointDto[] = Array.from(dailyNewMap.entries())
      .map(([label, newCustomers]) => ({ label, newCustomers }));

    // 客户总数
    const totalCustomers = await this.prisma.client.count();

    // 消费分布（按消费金额分段）
    const clients = await this.prisma.client.findMany({
      select: { id: true, totalSpent: true },
    });

    const segments: CustomerSegmentDto[] = [
      { segment: '低消费(0-500)', count: 0, percentage: 0 },
      { segment: '中消费(500-2000)', count: 0, percentage: 0 },
      { segment: '高消费(2000-5000)', count: 0, percentage: 0 },
      { segment: '超高消费(5000+)', count: 0, percentage: 0 },
    ];

    for (const c of clients) {
      const spent = Number(c.totalSpent || 0);
      if (spent < 500) segments[0].count++;
      else if (spent < 2000) segments[1].count++;
      else if (spent < 5000) segments[2].count++;
      else segments[3].count++;
    }

    for (const seg of segments) {
      seg.percentage = totalCustomers > 0 ? Math.round((seg.count / totalCustomers) * 100) : 0;
      seg.avgSpending = seg.count > 0 ? 0 : 0;
    }

    // 流失率（基于 ChurnRisk 表）
    const churnRiskCount = await this.prisma.churnRisk.count({
      where: { riskLevel: { in: ['HIGH', 'CRITICAL'] } },
    });
    const churnRate = totalCustomers > 0 ? Math.round((churnRiskCount / totalCustomers) * 100) : 0;

    // 高价值客户
    const highValueCount = segments[2].count + segments[3].count;

    return {
      newTrend,
      totalCustomers,
      spendingDistribution: segments,
      churnRate,
      highValueCount,
    };
  }

  /**
   * 导出报表
   */
  async exportReport(query: QueryAnalyticsDto): Promise<ExportResponseDto> {
    const format = (query as any).format || 'csv';
    const now = new Date();
    const timestamp = now.toISOString().replace(/[:.]/g, '-');
    const filename = `analytics-report-${timestamp}.${format}`;

    // 这里生成报表数据（实际项目中可写入文件或生成下载链接）
    // 目前返回模拟的导出信息
    const mockUrl = `/exports/${filename}`;

    return {
      downloadUrl: mockUrl,
      filename,
      format,
      generatedAt: now,
      rowCount: 1000,
    };
  }

  // ============ 私有工具方法 ============

  private getDateRange(
    range: AnalyticsTimeRange,
    customStart?: string,
    customEnd?: string,
  ): { startDate: Date; endDate: Date } {
    if (customStart && customEnd) {
      return {
        startDate: new Date(customStart),
        endDate: new Date(customEnd + 'T23:59:59'),
      };
    }

    const now = new Date();
    let startDate: Date;
    let endDate: Date;

    switch (range) {
      case AnalyticsTimeRange.TODAY:
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
        break;
      case AnalyticsTimeRange.WEEK:
        const dayOfWeek = now.getDay();
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek);
        endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
        break;
      case AnalyticsTimeRange.MONTH:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
        break;
      case AnalyticsTimeRange.QUARTER:
        const quarter = Math.floor(now.getMonth() / 3);
        startDate = new Date(now.getFullYear(), quarter * 3, 1);
        endDate = new Date(now.getFullYear(), quarter * 3 + 3, 0, 23, 59, 59);
        break;
      case AnalyticsTimeRange.YEAR:
        startDate = new Date(now.getFullYear(), 0, 1);
        endDate = new Date(now.getFullYear(), 11, 31, 23, 59, 59);
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    }

    return { startDate, endDate };
  }

  private formatDateLabel(date: Date, groupBy: AnalyticsGroupBy): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const week = this.getWeekNumber(date);

    switch (groupBy) {
      case AnalyticsGroupBy.DAY:
        return `${year}-${month}-${day}`;
      case AnalyticsGroupBy.WEEK:
        return `${year}-W${String(week).padStart(2, '0')}`;
      case AnalyticsGroupBy.MONTH:
        return `${year}-${month}`;
      default:
        return `${year}-${month}-${day}`;
    }
  }

  private getWeekNumber(date: Date): number {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil(((Number(d) - Number(yearStart)) / 86400000 + 1) / 7);
  }
}
