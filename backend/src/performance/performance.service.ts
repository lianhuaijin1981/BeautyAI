import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Performance, Prisma } from '@prisma/client';
import { CreatePerformanceDto } from './dto/create-performance.dto';
import { UpdatePerformanceDto } from './dto/update-performance.dto';
import { QueryPerformanceDto, CalculatePerformanceDto } from './dto/query-performance.dto';
import { PerformanceListResponseDto, PerformanceRankingResponseDto, PerformanceHistoryResponseDto } from './dto/performance.response.dto';

@Injectable()
export class PerformanceService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * 绩效列表查询
   */
  async findAll(query: QueryPerformanceDto): Promise<PerformanceListResponseDto> {
    const { beauticianId, period, level, page = 1, pageSize = 20 } = query;
    const where: Prisma.PerformanceWhereInput = {};

    if (beauticianId) where.beauticianId = beauticianId;
    if (period) where.period = period;
    if (level) where.level = level;

    const [list, total] = await Promise.all([
      this.prisma.performance.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.performance.count({ where }),
    ]);

    return { list, total, page, pageSize };
  }

  /**
   * 查询单个绩效
   */
  async findOne(id: string): Promise<Performance> {
    const record = await this.prisma.performance.findUnique({ where: { id } });
    if (!record) {
      throw new NotFoundException(`绩效记录不存在: ${id}`);
    }
    return record;
  }

  /**
   * 创建绩效记录
   */
  async create(dto: CreatePerformanceDto): Promise<Performance> {
    const data: Prisma.PerformanceCreateInput = {
      id: crypto.randomUUID(),
      beautician: { connect: { id: dto.beauticianId } },
      period: dto.period,
      serviceCount: dto.serviceCount || 0,
      revenue: new Prisma.Decimal(dto.revenue || 0),
      avgRating: new Prisma.Decimal(dto.avgRating || 5),
      score: dto.score ?? 100,
      level: dto.level || 'A',
      details: dto.details as any,
    };

    return this.prisma.performance.create({ data });
  }

  /**
   * 更新绩效记录
   */
  async update(id: string, dto: UpdatePerformanceDto): Promise<Performance> {
    await this.findOne(id);

    const data: Prisma.PerformanceUpdateInput = {};
    if (dto.serviceCount !== undefined) data.serviceCount = dto.serviceCount;
    if (dto.revenue !== undefined) data.revenue = new Prisma.Decimal(dto.revenue);
    if (dto.avgRating !== undefined) data.avgRating = new Prisma.Decimal(dto.avgRating);
    if (dto.score !== undefined) data.score = dto.score;
    if (dto.level !== undefined) data.level = dto.level;
    if (dto.details !== undefined) data.details = dto.details as any;

    return this.prisma.performance.update({ where: { id }, data });
  }

  /**
   * 自动核算绩效
   * score = (serviceCount * 30 + avgRating * 30 + revenue贡献 * 40) 加权
   */
  async calculate(dto: CalculatePerformanceDto): Promise<{ count: number; records: Performance[] }> {
    const { beauticianId, period } = dto;
    const targetPeriod = period || this.getLastMonthPeriod();

    // 获取绩效配置权重
    const weightConfig = await this.prisma.systemSetting.findUnique({
      where: { key: 'performance_weights' },
    });
    const weights = (weightConfig?.value as any) || {
      serviceCount: 30,
      avgRating: 30,
      revenue: 40,
    };

    // 构建查询条件
    const where: Prisma.UserWhereInput = { role: 'BEAUTICIAN' };
    if (beauticianId) where.id = beauticianId;

    const beauticians = await this.prisma.user.findMany({ where });
    const records: Performance[] = [];

    for (const b of beauticians) {
      // 统计该美容师在目标周期的服务数据
      const startDate = this.getPeriodStartDate(targetPeriod);
      const endDate = this.getPeriodEndDate(targetPeriod);

      const bookings = await this.prisma.booking.findMany({
        where: {
          beauticianId: b.id,
          scheduledAt: { gte: startDate, lte: endDate },
          status: 'COMPLETED',
        },
      });

      const serviceCount = bookings.length;
      const revenue = bookings.reduce((sum, bk) => sum + Number(bk.totalPrice || 0), 0);

      // 获取评分
      const surveys = await this.prisma.survey.findMany({
        where: {
          clientId: { in: bookings.map(bk => bk.clientId) },
          createdAt: { gte: startDate, lte: endDate },
        },
      });
      const avgRating = surveys.length > 0
        ? surveys.reduce((sum, s) => sum + s.rating, 0) / surveys.length
        : 5;

      // 计算得分
      // serviceCount 得分: 每单2分，最高30分
      const serviceScore = Math.min(weights.serviceCount, serviceCount * 2);
      // avgRating 得分: 按比例
      const ratingScore = Math.min(weights.avgRating, (avgRating / 5) * weights.avgRating);
      // revenue 得分: 按比例（假设目标5000元）
      const revenueTarget = 5000;
      const revenueScore = Math.min(weights.revenue, (revenue / revenueTarget) * weights.revenue);

      const score = Math.round(serviceScore + ratingScore + revenueScore);
      const level = this.getLevelByScore(score);

      // 查找是否已有记录
      const existing = await this.prisma.performance.findFirst({
        where: { beauticianId: b.id, period: targetPeriod },
      });

      const details = {
        serviceScore: Math.round(serviceScore),
        ratingScore: Math.round(ratingScore),
        revenueScore: Math.round(revenueScore),
        revenueTarget,
        weights,
        bookingsCount: serviceCount,
        surveysCount: surveys.length,
      };

      if (existing) {
        const updated = await this.prisma.performance.update({
          where: { id: existing.id },
          data: {
            serviceCount,
            revenue: new Prisma.Decimal(revenue),
            avgRating: new Prisma.Decimal(avgRating),
            score,
            level,
            details: details as any,
          },
        });
        records.push(updated);
      } else {
        const created = await this.prisma.performance.create({
          data: {
            id: crypto.randomUUID(),
            beautician: { connect: { id: b.id } },
            period: targetPeriod,
            serviceCount,
            revenue: new Prisma.Decimal(revenue),
            avgRating: new Prisma.Decimal(avgRating),
            score,
            level,
            details: details as any,
          },
        });
        records.push(created);
      }
    }

    return { count: records.length, records };
  }

  /**
   * 获取绩效排名
   */
  async getRanking(period?: string): Promise<PerformanceRankingResponseDto> {
    const targetPeriod = period || this.getLastMonthPeriod();

    const performances = await this.prisma.performance.findMany({
      where: { period: targetPeriod },
      orderBy: { score: 'desc' },
      take: 50,
    });

    // 获取美容师名称
    const beauticianIds = performances.map(p => p.beauticianId);
    const beauticians = await this.prisma.user.findMany({
      where: { id: { in: beauticianIds } },
      select: { id: true, name: true },
    });
    const beauticianMap = new Map(beauticians.map(b => [b.id, b.name]));

    const rankings = performances.map((p, index) => ({
      rank: index + 1,
      beauticianId: p.beauticianId,
      beauticianName: beauticianMap.get(p.beauticianId) || '未知',
      period: p.period,
      score: p.score,
      level: p.level,
      serviceCount: p.serviceCount,
      revenue: Number(p.revenue),
      avgRating: Number(p.avgRating),
    }));

    return {
      rankings,
      period: targetPeriod,
      generatedAt: new Date(),
    };
  }

  /**
   * 获取历史绩效
   */
  async getHistory(beauticianId: string): Promise<PerformanceHistoryResponseDto> {
    const history = await this.prisma.performance.findMany({
      where: { beauticianId },
      orderBy: { period: 'desc' },
    });

    const avgScore = history.length > 0
      ? Math.round(history.reduce((sum, h) => sum + h.score, 0) / history.length)
      : 0;

    const levelOrder = ['S', 'A', 'B', 'C', 'D'];
    const bestLevel = history.length > 0
      ? history.reduce((best, h) => {
          return levelOrder.indexOf(h.level) < levelOrder.indexOf(best) ? h.level : best;
        }, 'D')
      : 'N/A';

    return { history, beauticianId, avgScore, bestLevel };
  }

  // ============ 私有方法 ============

  private getLastMonthPeriod(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth(); // 0-based
    if (month === 0) {
      return `${year - 1}-12`;
    }
    return `${year}-${String(month).padStart(2, '0')}`;
  }

  private getPeriodStartDate(period: string): Date {
    const [year, month] = period.split('-').map(Number);
    return new Date(year, month - 1, 1);
  }

  private getPeriodEndDate(period: string): Date {
    const [year, month] = period.split('-').map(Number);
    return new Date(year, month, 0, 23, 59, 59);
  }

  private getLevelByScore(score: number): string {
    if (score >= 95) return 'S';
    if (score >= 85) return 'A';
    if (score >= 70) return 'B';
    if (score >= 60) return 'C';
    return 'D';
  }
}
