/**
 * Activities API - BeautyAI Frontend
 *
 * Marketing activity/promotion management endpoints
 */
import apiClient from './client';

// ─── Types ───────────────────────────────────────────────────────────────────

export type ActivityType = 'DISCOUNT' | 'BUNDLE' | 'LIMITED_TIME' | 'MEMBERSHIP' | 'SEASONAL';

export type ActivityStatus = 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'ENDED';

export interface Activity {
  id: string;
  title: string;
  subtitle?: string;
  type: ActivityType;
  description?: string;
  coverImage?: string;
  bannerImages: string[];
  startDate: string;
  endDate: string;
  applicableServices: string[];
  applicableCategories: string[];
  discountRate?: number;
  fixedPrice?: number;
  rules?: ActivityRule[];
  status: ActivityStatus;
  viewCount: number;
  participationCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityRule {
  condition: string;
  reward: string;
  description?: string;
}

export interface CreateActivityData {
  title: string;
  subtitle?: string;
  type: ActivityType;
  description?: string;
  coverImage?: string;
  bannerImages?: string[];
  startDate: string;
  endDate: string;
  applicableServices?: string[];
  applicableCategories?: string[];
  discountRate?: number;
  fixedPrice?: number;
  rules?: ActivityRule[];
}

export interface UpdateActivityData {
  title?: string;
  subtitle?: string;
  type?: ActivityType;
  description?: string;
  coverImage?: string;
  bannerImages?: string[];
  startDate?: string;
  endDate?: string;
  applicableServices?: string[];
  applicableCategories?: string[];
  discountRate?: number;
  fixedPrice?: number;
  rules?: ActivityRule[];
  status?: ActivityStatus;
}

export interface ActivityListResponse {
  items: Activity[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ActivityQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  type?: string;
  isActive?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  [key: string]: unknown
}

// ─── API ─────────────────────────────────────────────────────────────────────

/**
 * Get paginated activity list
 */
export async function getActivities(params?: ActivityQueryParams): Promise<ActivityListResponse> {
  const query = buildQueryString(params);
  return apiClient.get<ActivityListResponse>(`/activities${query}`);
}

/**
 * Get a single activity by ID
 */
export async function getActivity(id: string): Promise<Activity> {
  return apiClient.get<Activity>(`/activities/${id}`);
}

/**
 * Create a new activity
 */
export async function createActivity(data: CreateActivityData): Promise<Activity> {
  return apiClient.post<Activity>('/activities', data);
}

/**
 * Update an activity
 */
export async function updateActivity(id: string, data: UpdateActivityData): Promise<Activity> {
  return apiClient.patch<Activity>(`/activities/${id}`, data);
}

/**
 * Delete an activity
 */
export async function deleteActivity(id: string): Promise<void> {
  return apiClient.del<void>(`/activities/${id}`);
}

/**
 * Get currently active activities
 */
export async function getActiveActivities(): Promise<Activity[]> {
  return apiClient.get<Activity[]>('/activities/active');
}

/**
 * Toggle activity status (active/paused)
 */
export async function toggleActivityStatus(id: string): Promise<Activity> {
  return apiClient.patch<Activity>(`/activities/${id}/toggle`, {});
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

const activitiesApi = {
  getActivities,
  getActivity,
  createActivity,
  updateActivity,
  deleteActivity,
  getActiveActivities,
  toggleActivityStatus,
};

export default activitiesApi;
