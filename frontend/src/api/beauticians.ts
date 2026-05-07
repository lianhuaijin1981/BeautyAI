/**
 * Beauticians API - BeautyAI Frontend
 *
 * Beautician/staff management endpoints
 */
import apiClient from './client';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface Beautician {
  id: string;
  name: string;
  phone: string;
  email?: string;
  avatar?: string;
  gender: 'MALE' | 'FEMALE';
  birthday?: string;
  specialty: string[];
  bio?: string;
  level: 'JUNIOR' | 'SENIOR' | 'MASTER';
  commissionRate: number;
  status: 'ACTIVE' | 'INACTIVE' | 'ON_LEAVE' | 'TERMINATED';
  joinDate: string;
  workSchedule?: WorkSchedule;
  rating: number;
  totalServices: number;
  totalRevenue: number;
  createdAt: string;
  updatedAt: string;
}

export interface WorkSchedule {
  monday?: WorkDay;
  tuesday?: WorkDay;
  wednesday?: WorkDay;
  thursday?: WorkDay;
  friday?: WorkDay;
  saturday?: WorkDay;
  sunday?: WorkDay;
}

export interface WorkDay {
  start: string;
  end: string;
  isWorking: boolean;
}

export interface CreateBeauticianData {
  name: string;
  phone: string;
  password: string;
  email?: string;
  gender: 'MALE' | 'FEMALE';
  birthday?: string;
  specialty?: string[];
  bio?: string;
  level?: 'JUNIOR' | 'SENIOR' | 'MASTER';
  commissionRate?: number;
  workSchedule?: WorkSchedule;
}

export interface UpdateBeauticianData {
  name?: string;
  phone?: string;
  email?: string;
  avatar?: string;
  gender?: 'MALE' | 'FEMALE';
  birthday?: string;
  specialty?: string[];
  bio?: string;
  level?: 'JUNIOR' | 'SENIOR' | 'MASTER';
  commissionRate?: number;
  status?: 'ACTIVE' | 'INACTIVE' | 'ON_LEAVE' | 'TERMINATED';
  workSchedule?: WorkSchedule;
}

export interface BeauticianListResponse {
  items: Beautician[];
  total: number;
  page: number;
  pageSize: number;
}

export interface BeauticianQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  level?: string;
  specialty?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  [key: string]: unknown
}

// ─── API ─────────────────────────────────────────────────────────────────────

/**
 * Get paginated beautician list
 */
export async function getBeauticians(params?: BeauticianQueryParams): Promise<BeauticianListResponse> {
  const query = buildQueryString(params);
  return apiClient.get<BeauticianListResponse>(`/beauticians${query}`);
}

/**
 * Get a single beautician by ID
 */
export async function getBeautician(id: string): Promise<Beautician> {
  return apiClient.get<Beautician>(`/beauticians/${id}`);
}

/**
 * Create a new beautician (admin only)
 */
export async function createBeautician(data: CreateBeauticianData): Promise<Beautician> {
  return apiClient.post<Beautician>('/beauticians', data);
}

/**
 * Update a beautician
 */
export async function updateBeautician(id: string, data: UpdateBeauticianData): Promise<Beautician> {
  return apiClient.patch<Beautician>(`/beauticians/${id}`, data);
}

/**
 * Delete a beautician
 */
export async function deleteBeautician(id: string): Promise<void> {
  return apiClient.del<void>(`/beauticians/${id}`);
}

/**
 * Get beautician's schedule for a date range
 */
export async function getBeauticianSchedule(
  id: string,
  startDate: string,
  endDate: string,
): Promise<ScheduleEntry[]> {
  return apiClient.get<ScheduleEntry[]>(`/beauticians/${id}/schedule?startDate=${startDate}&endDate=${endDate}`);
}

/**
 * Get beautician's performance stats
 */
export async function getBeauticianStats(id: string): Promise<BeauticianStats> {
  return apiClient.get<BeauticianStats>(`/beauticians/${id}/stats`);
}

// ─── Additional Types ────────────────────────────────────────────────────────

export interface ScheduleEntry {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  type: 'APPOINTMENT' | 'BREAK' | 'LEAVE';
  note?: string;
}

export interface BeauticianStats {
  beauticianId: string;
  month: string;
  totalServices: number;
  totalCustomers: number;
  totalRevenue: number;
  commission: number;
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

const beauticiansApi = {
  getBeauticians,
  getBeautician,
  createBeautician,
  updateBeautician,
  deleteBeautician,
  getBeauticianSchedule,
  getBeauticianStats,
};

export default beauticiansApi;
