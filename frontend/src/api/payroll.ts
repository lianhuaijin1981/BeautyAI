/**
 * Payroll API - BeautyAI Frontend
 *
 * Payroll/salary management endpoints
 */
import apiClient from './client';

// ─── Types ───────────────────────────────────────────────────────────────────

export type PayrollStatus = 'DRAFT' | 'PENDING' | 'PAID' | 'CONFIRMED';

export interface PayrollRecord {
  id: string;
  staffId: string;
  staffName: string;
  month: string;
  // Base salary
  baseSalary: number;
  // Commission
  serviceCommission: number;
  productCommission: number;
  performanceBonus: number;
  // Allowances
  mealAllowance: number;
  transportAllowance: number;
  overtimePay: number;
  // Deductions
  lateDeduction: number;
  absenceDeduction: number;
  otherDeduction: number;
  socialInsurance: number;
  // Totals
  grossPay: number;
  totalDeductions: number;
  netPay: number;
  // Status
  status: PayrollStatus;
  paidAt?: string;
  paidBy?: string;
  paymentMethod?: string;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PayrollSummary {
  month: string;
  totalStaff: number;
  totalGrossPay: number;
  totalDeductions: number;
  totalNetPay: number;
  paidCount: number;
  pendingCount: number;
}

export interface SalaryStructure {
  staffId: string;
  staffName: string;
  baseSalary: number;
  commissionRate: number;
  mealAllowance: number;
  transportAllowance: number;
  socialInsuranceRate: number;
  effectiveDate: string;
}

export interface UpdateSalaryStructureData {
  baseSalary?: number;
  commissionRate?: number;
  mealAllowance?: number;
  transportAllowance?: number;
  socialInsuranceRate?: number;
  effectiveDate?: string;
}

export interface PayrollListResponse {
  items: PayrollRecord[];
  total: number;
  page: number;
  pageSize: number;
  summary: PayrollSummary | null;
}

export interface PayrollQueryParams {
  page?: number;
  pageSize?: number;
  staffId?: string;
  month?: string;
  status?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  [key: string]: unknown
}

// ─── API ─────────────────────────────────────────────────────────────────────

/**
 * Get paginated payroll records
 */
export async function getPayrollRecords(params?: PayrollQueryParams): Promise<PayrollListResponse> {
  const query = buildQueryString(params);
  return apiClient.get<PayrollListResponse>(`/payroll${query}`);
}

/**
 * Get a single payroll record by ID
 */
export async function getPayrollRecord(id: string): Promise<PayrollRecord> {
  return apiClient.get<PayrollRecord>(`/payroll/${id}`);
}

/**
 * Get payroll for a specific staff member and month
 */
export async function getStaffPayroll(staffId: string, month: string): Promise<PayrollRecord> {
  return apiClient.get<PayrollRecord>(`/payroll/staff/${staffId}?month=${month}`);
}

/**
 * Generate payroll for a month
 */
export async function generatePayroll(month: string): Promise<{ generated: number }> {
  return apiClient.post<{ generated: number }>('/payroll/generate', { month });
}

/**
 * Mark payroll as paid
 */
export async function markPayrollPaid(
  id: string,
  paymentMethod: string,
  note?: string,
): Promise<PayrollRecord> {
  return apiClient.patch<PayrollRecord>(`/payroll/${id}/pay`, { paymentMethod, note });
}

/**
 * Get salary structure for a staff member
 */
export async function getSalaryStructure(staffId: string): Promise<SalaryStructure> {
  return apiClient.get<SalaryStructure>(`/payroll/salary-structure/${staffId}`);
}

/**
 * Update salary structure for a staff member
 */
export async function updateSalaryStructure(
  staffId: string,
  data: UpdateSalaryStructureData,
): Promise<SalaryStructure> {
  return apiClient.patch<SalaryStructure>(`/payroll/salary-structure/${staffId}`, data);
}

/**
 * Get payroll summary for a month
 */
export async function getPayrollSummary(month: string): Promise<PayrollSummary> {
  return apiClient.get<PayrollSummary>(`/payroll/summary?month=${month}`);
}

/**
 * Export payroll records
 */
export async function exportPayroll(month: string): Promise<Blob> {
  return apiClient.get<Blob>(`/payroll/export?month=${month}`);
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

const payrollApi = {
  getPayrollRecords,
  getPayrollRecord,
  getStaffPayroll,
  generatePayroll,
  markPayrollPaid,
  getSalaryStructure,
  updateSalaryStructure,
  getPayrollSummary,
  exportPayroll,
};

export default payrollApi;
