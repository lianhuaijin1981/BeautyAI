/**
 * Analytics API - BeautyAI Frontend
 *
 * Business analytics and reporting endpoints
 */
import apiClient from './client';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface DashboardSummary {
  todayRevenue: number;
  todayOrders: number;
  todayAppointments: number;
  todayCustomers: number;
  revenueChange: number; // percentage vs yesterday
  ordersChange: number;
  appointmentsChange: number;
  customersChange: number;
}

export interface RevenueTrend {
  date: string;
  revenue: number;
  orders: number;
  customers: number;
}

export interface ServiceAnalytics {
  serviceId: string;
  serviceName: string;
  categoryName: string;
  bookings: number;
  revenue: number;
  avgRating: number;
  completionRate: number;
  trend: 'UP' | 'DOWN' | 'STABLE';
}

export interface CustomerAnalytics {
  totalCustomers: number;
  newCustomersThisMonth: number;
  returningCustomersThisMonth: number;
  customerRetentionRate: number;
  avgCustomerValue: number;
  avgVisitFrequency: number;
  topCustomers: TopCustomer[];
}

export interface TopCustomer {
  customerId: string;
  customerName: string;
  totalSpent: number;
  totalVisits: number;
  lastVisitDate: string;
}

export interface BeauticianAnalytics {
  staffId: string;
  staffName: string;
  totalServices: number;
  totalRevenue: number;
  avgRating: number;
  customerCount: number;
  performanceScore: number;
}

export interface TimeRangeParams {
  dateFrom?: string;
  dateTo?: string;
  period?: 'day' | 'week' | 'month' | 'quarter' | 'year';
  [key: string]: unknown
}

export interface RevenueBreakdown {
  source: string;
  amount: number;
  percentage: number;
}

export interface HourlyDistribution {
  hour: number;
  appointments: number;
  revenue: number;
}

export interface WeeklyPattern {
  dayOfWeek: number;
  appointments: number;
  revenue: number;
}

// ─── API ─────────────────────────────────────────────────────────────────────

/**
 * Get dashboard summary data
 */
export async function getDashboardSummary(): Promise<DashboardSummary> {
  return apiClient.get<DashboardSummary>('/analytics/dashboard');
}

/**
 * Get revenue trend over time
 */
export async function getRevenueTrend(params?: TimeRangeParams): Promise<RevenueTrend[]> {
  const query = buildQueryString(params);
  return apiClient.get<RevenueTrend[]>(`/analytics/revenue-trend${query}`);
}

/**
 * Get service performance analytics
 */
export async function getServiceAnalytics(params?: TimeRangeParams): Promise<ServiceAnalytics[]> {
  const query = buildQueryString(params);
  return apiClient.get<ServiceAnalytics[]>(`/analytics/services${query}`);
}

/**
 * Get customer analytics
 */
export async function getCustomerAnalytics(params?: TimeRangeParams): Promise<CustomerAnalytics> {
  const query = buildQueryString(params);
  return apiClient.get<CustomerAnalytics>(`/analytics/customers${query}`);
}

/**
 * Get beautician performance analytics
 */
export async function getBeauticianAnalytics(params?: TimeRangeParams): Promise<BeauticianAnalytics[]> {
  const query = buildQueryString(params);
  return apiClient.get<BeauticianAnalytics[]>(`/analytics/beauticians${query}`);
}

/**
 * Get revenue breakdown by source
 */
export async function getRevenueBreakdown(params?: TimeRangeParams): Promise<RevenueBreakdown[]> {
  const query = buildQueryString(params);
  return apiClient.get<RevenueBreakdown[]>(`/analytics/revenue-breakdown${query}`);
}

/**
 * Get hourly appointment distribution
 */
export async function getHourlyDistribution(params?: TimeRangeParams): Promise<HourlyDistribution[]> {
  const query = buildQueryString(params);
  return apiClient.get<HourlyDistribution[]>(`/analytics/hourly-distribution${query}`);
}

/**
 * Get weekly pattern analytics
 */
export async function getWeeklyPattern(params?: TimeRangeParams): Promise<WeeklyPattern[]> {
  const query = buildQueryString(params);
  return apiClient.get<WeeklyPattern[]>(`/analytics/weekly-pattern${query}`);
}

/**
 * Export analytics report
 */
export async function exportReport(
  type: string,
  params?: TimeRangeParams,
): Promise<Blob> {
  const query = buildQueryString({ type, ...params });
  return apiClient.get<Blob>(`/analytics/export${query}`);
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function buildQueryString(params?: Record<string, unknown>): string {
  if (!params) return '';
  const qs = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join('&');
  return qs ? `?${qs}` : '';
}

// ─── Default export ──────────────────────────────────────────────────────────

const analyticsApi = {
  getDashboardSummary,
  getRevenueTrend,
  getServiceAnalytics,
  getCustomerAnalytics,
  getBeauticianAnalytics,
  getRevenueBreakdown,
  getHourlyDistribution,
  getWeeklyPattern,
  exportReport,
};

export default analyticsApi;
