/**
 * Attendance API - BeautyAI Frontend
 *
 * Staff attendance/clock-in management endpoints
 */
import apiClient from './client';

// ─── Types ───────────────────────────────────────────────────────────────────

export type AttendanceStatus = 'PRESENT' | 'LATE' | 'ABSENT' | 'LEAVE' | 'HOLIDAY';

export type AttendanceType = 'CHECK_IN' | 'CHECK_OUT';

export interface AttendanceRecord {
  id: string;
  staffId: string;
  staffName: string;
  date: string;
  checkIn?: string;
  checkOut?: string;
  status: AttendanceStatus;
  checkInLocation?: string;
  checkOutLocation?: string;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceSummary {
  staffId: string;
  staffName: string;
  month: string;
  totalDays: number;
  presentDays: number;
  lateDays: number;
  absentDays: number;
  leaveDays: number;
  holidayDays: number;
  lateMinutes: number;
  attendanceRate: number;
}

export interface ClockInData {
  staffId?: string;
  location?: string;
  note?: string;
}

export interface ClockOutData {
  staffId?: string;
  location?: string;
  note?: string;
}

export interface AttendanceListResponse {
  items: AttendanceRecord[];
  total: number;
  page: number;
  pageSize: number;
  summary: AttendanceSummary | null;
}

export interface AttendanceQueryParams {
  page?: number;
  pageSize?: number;
  staffId?: string;
  date?: string;
  dateFrom?: string;
  dateTo?: string;
  status?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  [key: string]: unknown
}

export interface LeaveRequest {
  id: string;
  staffId: string;
  staffName: string;
  type: 'SICK' | 'PERSONAL' | 'ANNUAL' | 'MATERNITY' | 'OTHER';
  startDate: string;
  endDate: string;
  days: number;
  reason?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  approvedBy?: string;
  approvedAt?: string;
  createdAt: string;
}

// ─── API ─────────────────────────────────────────────────────────────────────

/**
 * Get paginated attendance records
 */
export async function getAttendanceRecords(params?: AttendanceQueryParams): Promise<AttendanceListResponse> {
  const query = buildQueryString(params);
  return apiClient.get<AttendanceListResponse>(`/attendance${query}`);
}

/**
 * Get a single attendance record by ID
 */
export async function getAttendanceRecord(id: string): Promise<AttendanceRecord> {
  return apiClient.get<AttendanceRecord>(`/attendance/${id}`);
}

/**
 * Clock in
 */
export async function clockIn(data?: ClockInData): Promise<AttendanceRecord> {
  return apiClient.post<AttendanceRecord>('/attendance/clock-in', data || {});
}

/**
 * Clock out
 */
export async function clockOut(data?: ClockOutData): Promise<AttendanceRecord> {
  return apiClient.post<AttendanceRecord>('/attendance/clock-out', data || {});
}

/**
 * Get today's attendance status
 */
export async function getTodayAttendance(): Promise<AttendanceRecord | null> {
  return apiClient.get<AttendanceRecord | null>('/attendance/today');
}

/**
 * Get attendance summary for a staff member
 */
export async function getAttendanceSummary(staffId: string, month: string): Promise<AttendanceSummary> {
  return apiClient.get<AttendanceSummary>(`/attendance/summary?staffId=${staffId}&month=${month}`);
}

/**
 * Get all staff attendance summary for a month
 */
export async function getMonthlyAttendanceSummary(month: string): Promise<AttendanceSummary[]> {
  return apiClient.get<AttendanceSummary[]>(`/attendance/monthly-summary?month=${month}`);
}

/**
 * Submit a leave request
 */
export async function submitLeaveRequest(data: {
  staffId?: string;
  type: 'SICK' | 'PERSONAL' | 'ANNUAL' | 'MATERNITY' | 'OTHER';
  startDate: string;
  endDate: string;
  reason?: string;
}): Promise<LeaveRequest> {
  return apiClient.post<LeaveRequest>('/attendance/leave', data);
}

/**
 * Get leave requests
 */
export async function getLeaveRequests(params?: {
  staffId?: string;
  status?: string;
  page?: number;
  pageSize?: number;
}): Promise<{ items: LeaveRequest[]; total: number }> {
  const query = buildQueryString(params);
  return apiClient.get<{ items: LeaveRequest[]; total: number }>(`/attendance/leave${query}`);
}

/**
 * Approve or reject leave request
 */
export async function reviewLeaveRequest(
  id: string,
  status: 'APPROVED' | 'REJECTED',
  note?: string,
): Promise<LeaveRequest> {
  return apiClient.patch<LeaveRequest>(`/attendance/leave/${id}`, { status, note });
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

const attendanceApi = {
  getAttendanceRecords,
  getAttendanceRecord,
  clockIn,
  clockOut,
  getTodayAttendance,
  getAttendanceSummary,
  getMonthlyAttendanceSummary,
  submitLeaveRequest,
  getLeaveRequests,
  reviewLeaveRequest,
};

export default attendanceApi;
