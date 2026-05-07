import { ApiProperty } from '@nestjs/swagger';

// ============ 仪表盘 KPI ============

export class KpiCardDto {
  @ApiProperty({ description: '指标名称' })
  title: string;

  @ApiProperty({ description: '指标值' })
  value: number | string;

  @ApiProperty({ description: '环比变化(%)', required: false })
  changePercent?: number;

  @ApiProperty({ description: '趋势(up/down/flat)', required: false })
  trend?: string;

  @ApiProperty({ description: '单位', required: false })
  unit?: string;
}

export class DashboardKpiResponseDto {
  @ApiProperty({ description: '今日预约数', type: KpiCardDto })
  todayBookings: KpiCardDto;

  @ApiProperty({ description: '本月客流量', type: KpiCardDto })
  monthlyTraffic: KpiCardDto;

  @ApiProperty({ description: '总业绩', type: KpiCardDto })
  totalRevenue: KpiCardDto;

  @ApiProperty({ description: '新增客户', type: KpiCardDto })
  newCustomers: KpiCardDto;

  @ApiProperty({ description: '复购率', type: KpiCardDto })
  repurchaseRate: KpiCardDto;

  @ApiProperty({ description: '平均客单价', type: KpiCardDto })
  avgOrderValue: KpiCardDto;
}

export class TopServiceDto {
  @ApiProperty({ description: '排名' })
  rank: number;

  @ApiProperty({ description: '服务ID' })
  serviceId: string;

  @ApiProperty({ description: '服务名称' })
  serviceName: string;

  @ApiProperty({ description: '预约次数' })
  bookings: number;

  @ApiProperty({ description: '收入' })
  revenue: number;

  @ApiProperty({ description: '评分' })
  rating: number;
}

// ============ 客流分析 ============

export class TrafficDataPointDto {
  @ApiProperty({ description: '日期/时间标签' })
  label: string;

  @ApiProperty({ description: '客流量' })
  count: number;

  @ApiProperty({ description: '新客数', required: false })
  newCustomers?: number;

  @ApiProperty({ description: '老客数', required: false })
  returningCustomers?: number;
}

export class TrafficAnalysisResponseDto {
  @ApiProperty({ description: '时间粒度(daily/weekly/monthly)' })
  granularity: string;

  @ApiProperty({ description: '数据点列表', type: [TrafficDataPointDto] })
  data: TrafficDataPointDto[];

  @ApiProperty({ description: '总客流量' })
  totalTraffic: number;

  @ApiProperty({ description: '新客占比(%)' })
  newCustomerRatio: number;

  @ApiProperty({ description: '复购率(%)' })
  repurchaseRate: number;

  @ApiProperty({ description: '高峰时段', type: [String] })
  peakHours: string[];
}

// ============ 业绩分析 ============

export class RevenueDataPointDto {
  @ApiProperty({ description: '标签' })
  label: string;

  @ApiProperty({ description: '业绩金额' })
  revenue: number;

  @ApiProperty({ description: '订单数', required: false })
  orderCount?: number;

  @ApiProperty({ description: '美容师ID', required: false })
  beauticianId?: string;

  @ApiProperty({ description: '美容师名称', required: false })
  beauticianName?: string;
}

export class RevenueAnalysisResponseDto {
  @ApiProperty({ description: '时间粒度' })
  granularity: string;

  @ApiProperty({ description: '总业绩' })
  totalRevenue: number;

  @ApiProperty({ description: '数据点列表', type: [RevenueDataPointDto] })
  data: RevenueDataPointDto[];

  @ApiProperty({ description: '按服务类型统计', type: [RevenueDataPointDto] })
  byService: RevenueDataPointDto[];

  @ApiProperty({ description: '按美容师统计', type: [RevenueDataPointDto] })
  byBeautician: RevenueDataPointDto[];
}

// ============ 运营效率 ============

export class EfficiencyMetricDto {
  @ApiProperty({ description: '指标名称' })
  name: string;

  @ApiProperty({ description: '指标值' })
  value: number;

  @ApiProperty({ description: '目标值', required: false })
  target?: number;

  @ApiProperty({ description: '单位', required: false })
  unit?: string;
}

export class EfficiencyAnalysisResponseDto {
  @ApiProperty({ description: '预约转化率', type: EfficiencyMetricDto })
  bookingConversion: EfficiencyMetricDto;

  @ApiProperty({ description: '核销率', type: EfficiencyMetricDto })
  verificationRate: EfficiencyMetricDto;

  @ApiProperty({ description: '人均服务单数', type: EfficiencyMetricDto })
  avgServicePerCapita: EfficiencyMetricDto;

  @ApiProperty({ description: '平均消费', type: EfficiencyMetricDto })
  avgConsumption: EfficiencyMetricDto;

  @ApiProperty({ description: '指标列表', type: [EfficiencyMetricDto] })
  metrics: EfficiencyMetricDto[];
}

// ============ 满意度统计 ============

export class SatisfactionDimensionDto {
  @ApiProperty({ description: '维度名称' })
  name: string;

  @ApiProperty({ description: '评分(1-5)' })
  score: number;

  @ApiProperty({ description: '参评人数' })
  count: number;
}

export class SatisfactionResponseDto {
  @ApiProperty({ description: '整体满意度(1-5)' })
  overallRating: number;

  @ApiProperty({ description: '总评价数' })
  totalSurveys: number;

  @ApiProperty({ description: '各维度评分', type: [SatisfactionDimensionDto] })
  dimensions: SatisfactionDimensionDto[];

  @ApiProperty({ description: '评分分布' })
  ratingDistribution: Record<string, number>;
}

// ============ 客户分析 ============

export class CustomerTrendPointDto {
  @ApiProperty({ description: '日期标签' })
  label: string;

  @ApiProperty({ description: '新增客户数' })
  newCustomers: number;

  @ApiProperty({ description: '活跃客户数', required: false })
  activeCustomers?: number;
}

export class CustomerSegmentDto {
  @ApiProperty({ description: '客群标签' })
  segment: string;

  @ApiProperty({ description: '客户数量' })
  count: number;

  @ApiProperty({ description: '占比(%)' })
  percentage: number;

  @ApiProperty({ description: '平均消费', required: false })
  avgSpending?: number;
}

export class CustomerAnalysisResponseDto {
  @ApiProperty({ description: '新增趋势', type: [CustomerTrendPointDto] })
  newTrend: CustomerTrendPointDto[];

  @ApiProperty({ description: '客户总数' })
  totalCustomers: number;

  @ApiProperty({ description: '消费分布', type: [CustomerSegmentDto] })
  spendingDistribution: CustomerSegmentDto[];

  @ApiProperty({ description: '流失率(%)' })
  churnRate: number;

  @ApiProperty({ description: '高价值客户数' })
  highValueCount: number;
}

// ============ 导出报表 ============

export class ExportResponseDto {
  @ApiProperty({ description: '下载链接' })
  downloadUrl: string;

  @ApiProperty({ description: '文件名' })
  filename: string;

  @ApiProperty({ description: '文件格式' })
  format: string;

  @ApiProperty({ description: '生成时间' })
  generatedAt: Date;

  @ApiProperty({ description: '数据行数' })
  rowCount: number;
}
