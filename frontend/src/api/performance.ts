/**
 * Performance API - BeautyAI Frontend
 *
 * Staff performance/KPI management endpoints
 */
import apiClient from './client';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface PerformanceRecord {
  id: string;
  staffId: string;
  staffName: string;
  month: string;
  // Service metrics
  totalServices: number;
  serviceRevenue: number;
  avgServiceValue: number;
  // Customer metrics
  totalCustomers: number;
  newCustomers: number;
  returningCustomers: number;
  customerSatisfaction: number; // 1-5
  // Attendance metrics
  attendanceRate: number;
  lateCount: number;
  // Rating metrics
  avgRating: number;
  fiveStarCount: number;
  fourStarCount: number;
  threeStarCount: number;
  twoStarCount: number;
  oneStarCount: number;
  // Commission
  baseCommission: number;
  bonusCommission: number;
  performanceBonus: number;
  totalCommission: number;
  // KPI scores
  kpiScore: number;
  kpiGrade: 'A' | 'B' | 'C' | 'D' | 'F';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PerformanceTarget {
  id: string;
  staffId?: string;
  month: string;
  serviceTarget: number;
  revenueTarget: number;
  customerTarget: number;
  ratingTarget: number;
  attendanceTarget: number;
  createdAt: string;
}

export interface PerformanceComparison {
  staffId: string;
  staffName: string;
  currentMonth: PerformanceRecord;
  previousMonth: PerformanceRecord;
  changes: {
    servicesChange: number;
    revenueChange: number;
    customersChange: number;
    ratingChange: number;
  };
}

export interface PerformanceRanking {
  staffId: string;
  staffName: string;
  avatar?: string;
  kpiScore: number;
  kpiGrade: 'A' | 'B' | 'C' | 'D' | 'F';
  totalRevenue: number;
  totalServices: number;
  avgRating: number;
  rank: number;
}

export interface PerformanceListResponse {
  items: PerformanceRecord[];
  total: number;
  page: number;
  pageSize: number;
}

export interface PerformanceQueryParams {
  page?: number;
  pageSize?: number;
  staffId?: string;
  month?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  [key: string]: unknown
}

// ─── API ─────────────────────────────────────────────────────────────────────

/**
 * Get paginated performance records
 */
export async function getPerformanceRecords(params?: PerformanceQueryParams): Promise<PerformanceListResponse> {
  const query = buildQueryString(params);
  return apiClient.get<PerformanceListResponse>(`/performance${query}`);
}

/**
 * Get a single performance record by ID
 */
export async function getPerformanceRecord(id: string): Promise<PerformanceRecord> {
  return apiClient.get<PerformanceRecord>(`/performance/${id}`);
}

/**
 * Get performance record for a specific staff member and month
 */
export async function getStaffPerformance(staffId: string, month: string): Promise<PerformanceRecord> {
  return apiClient.get<PerformanceRecord>(`/performance/staff/${staffId}?month=${month}`);
}

/**
 * Set performance targets for a staff member
 */
export async function setPerformanceTarget(data: PerformanceTarget): Promise<PerformanceTarget> {
  return apiClient.post<PerformanceTarget>('/performance/targets', data);
}

/**
 * Get performance targets for a staff member
 */
export async function getPerformanceTargets(staffId: string, month: string): Promise<PerformanceTarget> {
  return apiClient.get<PerformanceTarget>(`/performance/targets?staffId=${staffId}&month=${month}`);
}

/**
 * Get performance comparison (current vs previous month)
 */
export async function getPerformanceComparison(staffId: string): Promise<PerformanceComparison> {
  return apiClient.get<PerformanceComparison>(`/performance/staff/${staffId}/comparison`);
}

/**
 * Get performance ranking for a month
 */
export async function getPerformanceRanking(month: string): Promise<PerformanceRanking[]> {
  return apiClient.get<PerformanceRanking[]>(`/performance/ranking?month=${month}`);
}

/**
 * Get performance trend for a staff member
 */
export async function getPerformanceTrend(staffId: string, months?: number): Promise<PerformanceTrend[]> {
  const query = months ? `?months=${months}` : '';
  return apiClient.get<PerformanceTrend[]>(`/performance/staff/${staffId}/trend${query}`);
}

// ─── Additional Types ────────────────────────────────────────────────────────

export interface PerformanceTrend {
  month: string;
  kpiScore: number;
  totalServices: number;
  serviceRevenue: number;
  totalCustomers: number;
  avgRating: number;
  attendanceRate: number;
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

const performanceApi = {
  getPerformanceRecords,
  getPerformanceRecord,
  getStaffPerformance,
  setPerformanceTarget,
  getPerformanceTargets,
  getPerformanceComparison,
  getPerformanceRanking,
  getPerformanceTrend,
};

export default performanceApi;
