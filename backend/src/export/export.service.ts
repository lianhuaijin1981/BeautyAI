import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Parser } from 'json2csv';
import * as XLSX from 'xlsx';
import {
  ExportCustomerQueryDto,
  ExportOrderQueryDto,
  ExportPayrollQueryDto,
  ExportAnalyticsQueryDto,
} from './dto';

@Injectable()
export class ExportService {
  private readonly logger = new Logger(ExportService.name);

  constructor(private readonly prisma: PrismaService) {}

  // ==================== CSV Export Helpers ====================

  private generateCSV(data: any[], fields: string[]): Buffer {
    try {
      const parser = new Parser({ fields });
      const csv = parser.parse(data);
      return Buffer.from('\ufeff' + csv, 'utf-8'); // BOM for Excel UTF-8
    } catch (error) {
      this.logger.error(`CSV generation error: ${error.message}`);
      throw new BadRequestException('CSV 文件生成失败');
    }
  }

  private generateExcel(data: any[], fields: string[], sheetName: string): Buffer {
    try {
      // Map data to ordered fields
      const filteredData = data.map((row) => {
        const obj: Record<string, any> = {};
        fields.forEach((field) => {
          obj[field] = row[field] ?? '';
        });
        return obj;
      });

      const worksheet = XLSX.utils.json_to_sheet(filteredData);
      const workbook = XLSX.utils.book_new();

      // Set column widths
      const colWidths = fields.map((field) => ({
        wch: Math.max(field.length * 2 + 2, 12),
      }));
      worksheet['!cols'] = colWidths;

      XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

      return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    } catch (error) {
      this.logger.error(`Excel generation error: ${error.message}`);
      throw new BadRequestException('Excel 文件生成失败');
    }
  }

  private buildFileName(prefix: string, format: 'csv' | 'excel'): string {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const ext = format === 'csv' ? 'csv' : 'xlsx';
    return `${prefix}_${timestamp}.${ext}`;
  }

  // ==================== Customer Export ====================

  async exportCustomers(
    query: ExportCustomerQueryDto,
  ): Promise<{ buffer: Buffer; filename: string }> {
    const { format = 'excel', keyword, skinType, memberLevel, startDate, endDate } = query;

    const where: any = {};

    if (keyword) {
      where.OR = [
        { name: { contains: keyword, mode: 'insensitive' } },
        { phone: { contains: keyword, mode: 'insensitive' } },
      ];
    }
    if (skinType) where.skinType = skinType;
    if (memberLevel) where.memberLevel = parseInt(memberLevel, 10);
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const customers = await this.prisma.customer.findMany({
      where,
      include: {
        user: {
          select: { phone: true },
        },
        _count: {
          select: { orders: true, appointments: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const exportData = customers.map((c) => ({
      客户ID: c.id,
      姓名: c.name || '',
      手机号: c.user?.phone || c.phone || '',
      性别: c.gender || '',
      生日: c.birthday ? new Date(c.birthday).toLocaleDateString('zh-CN') : '',
      肤质: c.skinType || '',
      会员等级: c.memberLevel ?? '',
      总消费: c.totalSpent ?? 0,
      订单数: c._count.orders,
      预约数: c._count.appointments,
      最近消费: c.lastVisit ? new Date(c.lastVisit).toLocaleDateString('zh-CN') : '',
      备注: c.notes || '',
      注册时间: new Date(c.createdAt).toLocaleString('zh-CN'),
    }));

    const fields = [
      '客户ID', '姓名', '手机号', '性别', '生日', '肤质', '会员等级',
      '总消费', '订单数', '预约数', '最近消费', '备注', '注册时间',
    ];

    const buffer =
      format === 'csv'
        ? this.generateCSV(exportData, fields)
        : this.generateExcel(exportData, fields, '客户列表');

    return { buffer, filename: this.buildFileName('customers', format) };
  }

  // ==================== Order Export ====================

  async exportOrders(
    query: ExportOrderQueryDto,
  ): Promise<{ buffer: Buffer; filename: string }> {
    const { format = 'excel', status, clientId, startDate, endDate } = query;

    const where: any = {};

    if (status) where.status = status;
    if (clientId) where.clientId = clientId;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const orders = await this.prisma.order.findMany({
      where,
      include: {
        customer: { select: { name: true, phone: true } },
        service: { select: { name: true } },
        beautician: { select: { name: true } },
        coupon: { select: { code: true, discount: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const exportData = orders.map((o) => ({
      订单ID: o.id,
      客户姓名: o.customer?.name || '',
      客户电话: o.customer?.phone || '',
      服务项目: o.service?.name || '',
      美容师: o.beautician?.name || '',
      原价: o.originalPrice ?? 0,
      折扣: o.discount ?? 0,
      实付金额: o.finalPrice ?? 0,
      支付方式: o.paymentMethod || '',
      状态: this.translateOrderStatus(o.status),
      优惠券: o.coupon?.code || '',
      创建时间: new Date(o.createdAt).toLocaleString('zh-CN'),
      更新时间: new Date(o.updatedAt).toLocaleString('zh-CN'),
    }));

    const fields = [
      '订单ID', '客户姓名', '客户电话', '服务项目', '美容师', '原价',
      '折扣', '实付金额', '支付方式', '状态', '优惠券', '创建时间', '更新时间',
    ];

    const buffer =
      format === 'csv'
        ? this.generateCSV(exportData, fields)
        : this.generateExcel(exportData, fields, '订单列表');

    return { buffer, filename: this.buildFileName('orders', format) };
  }

  // ==================== Payroll Export ====================

  async exportPayroll(
    query: ExportPayrollQueryDto,
  ): Promise<{ buffer: Buffer; filename: string }> {
    const { period, format = 'excel', beauticianId } = query;

    const where: any = { period };
    if (beauticianId) where.beauticianId = beauticianId;

    const payrolls = await this.prisma.payroll.findMany({
      where,
      include: {
        beautician: {
          include: {
            user: { select: { phone: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const exportData = payrolls.map((p) => ({
      工资ID: p.id,
      美容师: p.beautician?.name || '',
      联系电话: p.beautician?.user?.phone || '',
      月份: p.period,
      基本工资: p.baseSalary ?? 0,
      提成: p.commission ?? 0,
      奖金: p.bonus ?? 0,
      加班费: p.overtimePay ?? 0,
      扣款: p.deduction ?? 0,
      社保: p.insurance ?? 0,
      公积金: p.housingFund ?? 0,
      应发工资: p.grossSalary ?? 0,
      实发工资: p.netSalary ?? 0,
      备注: p.notes || '',
    }));

    const fields = [
      '工资ID', '美容师', '联系电话', '月份', '基本工资', '提成', '奖金',
      '加班费', '扣款', '社保', '公积金', '应发工资', '实发工资', '备注',
    ];

    const buffer =
      format === 'csv'
        ? this.generateCSV(exportData, fields)
        : this.generateExcel(exportData, fields, '工资表');

    return { buffer, filename: this.buildFileName(`payroll_${period}`, format) };
  }

  // ==================== Analytics Export ====================

  async exportAnalytics(
    query: ExportAnalyticsQueryDto,
  ): Promise<{ buffer: Buffer; filename: string }> {
    const { type, startDate, endDate, format = 'excel' } = query;

    const start = startDate ? new Date(startDate) : new Date(new Date().getFullYear(), 0, 1);
    const end = endDate ? new Date(endDate) : new Date();

    let exportData: any[] = [];
    let fields: string[] = [];
    let sheetName = '分析报表';

    switch (type) {
      case 'revenue':
        ({ data: exportData, fields, sheetName } =
          await this.buildRevenueAnalytics(start, end));
        break;
      case 'customers':
        ({ data: exportData, fields, sheetName } =
          await this.buildCustomerAnalytics(start, end));
        break;
      case 'services':
        ({ data: exportData, fields, sheetName } =
          await this.buildServiceAnalytics(start, end));
        break;
      case 'appointments':
        ({ data: exportData, fields, sheetName } =
          await this.buildAppointmentAnalytics(start, end));
        break;
      case 'employees':
        ({ data: exportData, fields, sheetName } =
          await this.buildEmployeeAnalytics(start, end));
        break;
      default:
        throw new BadRequestException('无效的分析类型');
    }

    const buffer =
      format === 'csv'
        ? this.generateCSV(exportData, fields)
        : this.generateExcel(exportData, fields, sheetName);

    return { buffer, filename: this.buildFileName(`analytics_${type}`, format) };
  }

  // ==================== Analytics Builders ====================

  private async buildRevenueAnalytics(start: Date, end: Date) {
    const orders = await this.prisma.order.findMany({
      where: {
        createdAt: { gte: start, lte: end },
        status: 'COMPLETED',
      },
      include: {
        service: { select: { name: true, category: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    // Group by month
    const monthlyData: Record<string, { revenue: number; count: number }> = {};
    orders.forEach((o) => {
      const month = o.createdAt.toISOString().slice(0, 7);
      if (!monthlyData[month]) monthlyData[month] = { revenue: 0, count: 0 };
      monthlyData[month].revenue += o.finalPrice ?? 0;
      monthlyData[month].count += 1;
    });

    const data = Object.entries(monthlyData).map(([月份, v]) => ({
      月份,
      营收金额: v.revenue.toFixed(2),
      订单数: v.count,
      客单价: v.count > 0 ? (v.revenue / v.count).toFixed(2) : '0.00',
    }));

    return { data, fields: ['月份', '营收金额', '订单数', '客单价'], sheetName: '营收分析' };
  }

  private async buildCustomerAnalytics(start: Date, end: Date) {
    const customers = await this.prisma.customer.findMany({
      where: { createdAt: { gte: start, lte: end } },
      include: {
        _count: { select: { orders: true, appointments: true } },
      },
    });

    const data = customers.map((c) => ({
      客户ID: c.id,
      姓名: c.name || '',
      性别: c.gender || '',
      肤质: c.skinType || '',
      会员等级: c.memberLevel ?? '',
      总消费: (c.totalSpent ?? 0).toFixed(2),
      订单数: c._count.orders,
      预约数: c._count.appointments,
      注册时间: new Date(c.createdAt).toLocaleDateString('zh-CN'),
    }));

    return { data, fields: ['客户ID', '姓名', '性别', '肤质', '会员等级', '总消费', '订单数', '预约数', '注册时间'], sheetName: '客户分析' };
  }

  private async buildServiceAnalytics(start: Date, end: Date) {
    const orders = await this.prisma.order.findMany({
      where: {
        createdAt: { gte: start, lte: end },
        status: 'COMPLETED',
      },
      include: {
        service: { select: { name: true, category: true } },
      },
    });

    const serviceMap: Record<string, { count: number; revenue: number }> = {};
    orders.forEach((o) => {
      const name = o.service?.name || '未知服务';
      if (!serviceMap[name]) serviceMap[name] = { count: 0, revenue: 0 };
      serviceMap[name].count += 1;
      serviceMap[name].revenue += o.finalPrice ?? 0;
    });

    const data = Object.entries(serviceMap)
      .map(([服务名称, v]) => ({
        服务名称,
        类别: orders.find((o) => o.service?.name ===服务名称)?.service?.category || '',
        销售次数: v.count,
        总营收: v.revenue.toFixed(2),
      }))
      .sort((a, b) => b.销售次数 - a.销售次数);

    return { data, fields: ['服务名称', '类别', '销售次数', '总营收'], sheetName: '服务分析' };
  }

  private async buildAppointmentAnalytics(start: Date, end: Date) {
    const appointments = await this.prisma.appointment.findMany({
      where: { createdAt: { gte: start, lte: end } },
      include: {
        beautician: { select: { name: true } },
        service: { select: { name: true } },
      },
    });

    const statusCount: Record<string, number> = {};
    appointments.forEach((a) => {
      statusCount[a.status] = (statusCount[a.status] || 0) + 1;
    });

    const data = Object.entries(statusCount).map(([状态, 数量]) => ({
      状态: this.translateAppointmentStatus(状态),
      数量,
      占比: ((数量 / appointments.length) * 100).toFixed(2) + '%',
    }));

    return { data, fields: ['状态', '数量', '占比'], sheetName: '预约分析' };
  }

  private async buildEmployeeAnalytics(start: Date, end: Date) {
    const performances = await this.prisma.performance.findMany({
      where: { date: { gte: start, lte: end } },
      include: {
        beautician: { select: { name: true } },
      },
    });

    const empMap: Record<string, { services: number; revenue: number; score: number; count: number }> = {};
    performances.forEach((p) => {
      const name = p.beautician?.name || '未知';
      if (!empMap[name]) empMap[name] = { services: 0, revenue: 0, score: 0, count: 0 };
      empMap[name].services += p.serviceCount ?? 0;
      empMap[name].revenue += p.revenue ?? 0;
      empMap[name].score += p.satisfactionScore ?? 0;
      empMap[name].count += 1;
    });

    const data = Object.entries(empMap).map(([员工, v]) => ({
      员工,
      服务次数: v.services,
      总业绩: v.revenue.toFixed(2),
      平均满意度: v.count > 0 ? (v.score / v.count).toFixed(2) : '0.00',
    }));

    return { data, fields: ['员工', '服务次数', '总业绩', '平均满意度'], sheetName: '员工分析' };
  }

  // ==================== Translation Helpers ====================

  private translateOrderStatus(status: string): string {
    const map: Record<string, string> = {
      PENDING: '待支付',
      PAID: '已支付',
      PROCESSING: '服务中',
      COMPLETED: '已完成',
      CANCELLED: '已取消',
      REFUNDED: '已退款',
    };
    return map[status] || status;
  }

  private translateAppointmentStatus(status: string): string {
    const map: Record<string, string> = {
      PENDING: '待确认',
      CONFIRMED: '已确认',
      IN_PROGRESS: '服务中',
      COMPLETED: '已完成',
      CANCELLED: '已取消',
      NO_SHOW: '未到店',
    };
    return map[status] || status;
  }
}
