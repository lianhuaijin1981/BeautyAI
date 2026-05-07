import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { EventsService } from '../../events/events.service';
import { Payroll, PayrollStatus, Prisma } from '@prisma/client';
import { CreatePayrollDto } from './dto/create-payroll.dto';
import { UpdatePayrollDto } from './dto/update-payroll.dto';
import { QueryPayrollDto, CalculatePayrollDto } from './dto/query-payroll.dto';
import { PayrollListResponseDto, PayrollHistoryResponseDto, PayrollCalculateResultDto } from './dto/payroll.response.dto';

@Injectable()
export class PayrollService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventsService: EventsService,
  ) {}

  /**
   * 工资列表查询
   */
  async findAll(query: QueryPayrollDto): Promise<PayrollListResponseDto> {
    const { beauticianId, period, status, page = 1, pageSize = 20 } = query;
    const where: Prisma.PayrollWhereInput = {};

    if (beauticianId) where.beauticianId = beauticianId;
    if (period) where.period = period;
    if (status) where.status = status;

    const [list, total] = await Promise.all([
      this.prisma.payroll.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.payroll.count({ where }),
    ]);

    return { list, total, page, pageSize };
  }

  /**
   * 查询单个工资记录
   */
  async findOne(id: string): Promise<Payroll> {
    const record = await this.prisma.payroll.findUnique({ where: { id } });
    if (!record) {
      throw new NotFoundException(`工资记录不存在: ${id}`);
    }
    return record;
  }

  /**
   * 创建工资记录
   * totalSalary = baseSalary + performancePay + commission + bonus - deductions
   */
  async create(dto: CreatePayrollDto): Promise<Payroll> {
    const totalSalary =
      (dto.baseSalary || 0) +
      (dto.performancePay || 0) +
      (dto.commission || 0) +
      (dto.bonus || 0) -
      (dto.deductions || 0);

    const data: Prisma.PayrollCreateInput = {
      id: crypto.randomUUID(),
      beautician: { connect: { id: dto.beauticianId } },
      period: dto.period,
      baseSalary: new Prisma.Decimal(dto.baseSalary),
      performancePay: new Prisma.Decimal(dto.performancePay || 0),
      commission: new Prisma.Decimal(dto.commission || 0),
      bonus: new Prisma.Decimal(dto.bonus || 0),
      deductions: new Prisma.Decimal(dto.deductions || 0),
      totalSalary: new Prisma.Decimal(totalSalary),
      status: PayrollStatus.DRAFT,
    };

    return this.prisma.payroll.create({ data });
  }

  /**
   * 更新工资记录
   */
  async update(id: string, dto: UpdatePayrollDto): Promise<Payroll> {
    const existing = await this.findOne(id);

    if (existing.status === PayrollStatus.PAID) {
      throw new BadRequestException('已发放的工资不能修改');
    }

    const data: Prisma.PayrollUpdateInput = {};
    if (dto.baseSalary !== undefined) data.baseSalary = new Prisma.Decimal(dto.baseSalary);
    if (dto.performancePay !== undefined) data.performancePay = new Prisma.Decimal(dto.performancePay);
    if (dto.commission !== undefined) data.commission = new Prisma.Decimal(dto.commission);
    if (dto.bonus !== undefined) data.bonus = new Prisma.Decimal(dto.bonus);
    if (dto.deductions !== undefined) data.deductions = new Prisma.Decimal(dto.deductions);

    // 重新计算实发工资
    const baseSalary = dto.baseSalary !== undefined ? dto.baseSalary : Number(existing.baseSalary);
    const performancePay = dto.performancePay !== undefined ? dto.performancePay : Number(existing.performancePay);
    const commission = dto.commission !== undefined ? dto.commission : Number(existing.commission);
    const bonus = dto.bonus !== undefined ? dto.bonus : Number(existing.bonus);
    const deductions = dto.deductions !== undefined ? dto.deductions : Number(existing.deductions);

    data.totalSalary = new Prisma.Decimal(baseSalary + performancePay + commission + bonus - deductions);

    return this.prisma.payroll.update({ where: { id }, data });
  }

  /**
   * 自动算薪
   * 根据绩效数据和工资配置自动计算工资
   */
  async calculate(dto: CalculatePayrollDto): Promise<PayrollCalculateResultDto> {
    const { beauticianId, period } = dto;
    const targetPeriod = period || this.getLastMonthPeriod();

    // 获取工资计算配置
    const payrollConfig = await this.prisma.systemSetting.findUnique({
      where: { key: 'payroll_config' },
    });
    const config = (payrollConfig?.value as any) || {
      commissionRate: 0.1, // 默认10%提成
    };

    // 构建查询条件
    const where: Prisma.UserWhereInput = { role: 'BEAUTICIAN' };
    if (beauticianId) where.id = beauticianId;

    const beauticians = await this.prisma.user.findMany({ where });
    const records: Payroll[] = [];

    for (const b of beauticians) {
      // 获取绩效数据
      const performance = await this.prisma.performance.findFirst({
        where: { beauticianId: b.id, period: targetPeriod },
      });

      // 获取基本工资配置
      const baseSalarySetting = await this.prisma.systemSetting.findUnique({
        where: { key: `base_salary_${b.id}` },
      });
      const baseSalary = baseSalarySetting?.value
        ? Number(baseSalarySetting.value)
        : 3000; // 默认3000

      // 绩效工资
      const performancePay = performance
        ? this.calculatePerformancePay(performance.score)
        : 0;

      // 提成（根据业绩计算）
      const revenue = performance ? Number(performance.revenue) : 0;
      const commission = Math.round(revenue * config.commissionRate * 100) / 100;

      // 计算总工资
      const totalSalary = baseSalary + performancePay + commission;

      // 查找是否已有记录
      const existing = await this.prisma.payroll.findFirst({
        where: { beauticianId: b.id, period: targetPeriod },
      });

      if (existing) {
        // 只有草稿状态才能重新计算
        if (existing.status === PayrollStatus.DRAFT) {
          const updated = await this.prisma.payroll.update({
            where: { id: existing.id },
            data: {
              baseSalary: new Prisma.Decimal(baseSalary),
              performancePay: new Prisma.Decimal(performancePay),
              commission: new Prisma.Decimal(commission),
              totalSalary: new Prisma.Decimal(totalSalary),
            },
          });
          records.push(updated);
        } else {
          records.push(existing);
        }
      } else {
        const created = await this.prisma.payroll.create({
          data: {
            id: crypto.randomUUID(),
            beautician: { connect: { id: b.id } },
            period: targetPeriod,
            baseSalary: new Prisma.Decimal(baseSalary),
            performancePay: new Prisma.Decimal(performancePay),
            commission: new Prisma.Decimal(commission),
            bonus: new Prisma.Decimal(0),
            deductions: new Prisma.Decimal(0),
            totalSalary: new Prisma.Decimal(totalSalary),
            status: PayrollStatus.DRAFT,
          },
        });
        records.push(created);
      }
    }

    return { count: records.length, records };
  }

  /**
   * 确认工资
   */
  async confirm(id: string): Promise<Payroll> {
    const existing = await this.findOne(id);

    if (existing.status !== PayrollStatus.DRAFT) {
      throw new BadRequestException('只有草稿状态的工资可以确认');
    }

    return this.prisma.payroll.update({
      where: { id },
      data: { status: PayrollStatus.CONFIRMED },
    });
  }

  /**
   * 发放工资
   */
  async pay(id: string): Promise<Payroll> {
    const existing = await this.findOne(id);

    if (existing.status === PayrollStatus.PAID) {
      throw new BadRequestException('工资已发放');
    }

    const updated = await this.prisma.payroll.update({
      where: { id },
      data: {
        status: PayrollStatus.PAID,
        paidAt: new Date(),
      },
    });

    // 异步推送工资发放通知
    this.eventsService.notifyPayrollPaid(updated).catch(() => {});

    return updated;
  }

  /**
   * 获取工资历史
   */
  async getHistory(beauticianId: string): Promise<PayrollHistoryResponseDto> {
    const history = await this.prisma.payroll.findMany({
      where: { beauticianId },
      orderBy: { period: 'desc' },
    });

    const salaries = history.map(h => Number(h.totalSalary));
    const avgTotalSalary = salaries.length > 0
      ? Math.round(salaries.reduce((a, b) => a + b, 0) / salaries.length * 100) / 100
      : 0;
    const maxTotalSalary = salaries.length > 0 ? Math.max(...salaries) : 0;
    const minTotalSalary = salaries.length > 0 ? Math.min(...salaries) : 0;

    return { history, beauticianId, avgTotalSalary, maxTotalSalary, minTotalSalary };
  }

  // ============ 私有方法 ============

  private getLastMonthPeriod(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    if (month === 0) {
      return `${year - 1}-12`;
    }
    return `${year}-${String(month).padStart(2, '0')}`;
  }

  /**
   * 根据绩效得分计算绩效工资
   */
  private calculatePerformancePay(score: number): number {
    if (score >= 95) return 2000;
    if (score >= 90) return 1500;
    if (score >= 85) return 1000;
    if (score >= 80) return 500;
    if (score >= 70) return 200;
    return 0;
  }
}
