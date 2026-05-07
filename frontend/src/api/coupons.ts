/**
 * Coupons API - BeautyAI Frontend
 *
 * Coupon/voucher management endpoints
 */
import apiClient from './client';

// ─── Types ───────────────────────────────────────────────────────────────────

export type CouponType = 'PERCENTAGE' | 'FIXED' | 'FREE_SERVICE' | 'GIFT_CARD';

export type CouponStatus = 'ACTIVE' | 'INACTIVE' | 'EXPIRED' | 'DEPLETED';

export interface Coupon {
  id: string;
  code: string;
  name: string;
  type: CouponType;
  value: number; // percentage or fixed amount
  minOrderAmount?: number;
  maxDiscount?: number;
  applicableServices?: string[];
  applicableCategories?: string[];
  usageLimit: number;
  usageCount: number;
  perCustomerLimit?: number;
  startDate?: string;
  endDate?: string;
  status: CouponStatus;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCouponData {
  code: string;
  name: string;
  type: CouponType;
  value: number;
  minOrderAmount?: number;
  maxDiscount?: number;
  applicableServices?: string[];
  applicableCategories?: string[];
  usageLimit: number;
  perCustomerLimit?: number;
  startDate?: string;
  endDate?: string;
  description?: string;
}

export interface UpdateCouponData {
  name?: string;
  type?: CouponType;
  value?: number;
  minOrderAmount?: number;
  maxDiscount?: number;
  applicableServices?: string[];
  applicableCategories?: string[];
  usageLimit?: number;
  perCustomerLimit?: number;
  startDate?: string;
  endDate?: string;
  description?: string;
  status?: CouponStatus;
}

export interface CouponListResponse {
  items: Coupon[];
  total: number;
  page: number;
  pageSize: number;
}

export interface CouponQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  type?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  [key: string]: unknown
}

export interface ValidateCouponResult {
  valid: boolean;
  coupon?: Coupon;
  discountAmount: number;
  finalAmount: number;
  message?: string;
}

// ─── API ─────────────────────────────────────────────────────────────────────

/**
 * Get paginated coupon list
 */
export async function getCoupons(params?: CouponQueryParams): Promise<CouponListResponse> {
  const query = buildQueryString(params);
  return apiClient.get<CouponListResponse>(`/coupons${query}`);
}

/**
 * Get a single coupon by ID
 */
export async function getCoupon(id: string): Promise<Coupon> {
  return apiClient.get<Coupon>(`/coupons/${id}`);
}

/**
 * Create a new coupon
 */
export async function createCoupon(data: CreateCouponData): Promise<Coupon> {
  return apiClient.post<Coupon>('/coupons', data);
}

/**
 * Update a coupon
 */
export async function updateCoupon(id: string, data: UpdateCouponData): Promise<Coupon> {
  return apiClient.patch<Coupon>(`/coupons/${id}`, data);
}

/**
 * Delete a coupon
 */
export async function deleteCoupon(id: string): Promise<void> {
  return apiClient.del<void>(`/coupons/${id}`);
}

/**
 * Validate a coupon code against an order
 */
export async function validateCoupon(
  code: string,
  orderAmount: number,
  serviceIds?: string[],
): Promise<ValidateCouponResult> {
  return apiClient.post<ValidateCouponResult>('/coupons/validate', {
    code,
    orderAmount,
    serviceIds,
  });
}

/**
 * Get customer's coupons
 */
export async function getCustomerCoupons(customerId: string): Promise<Coupon[]> {
  return apiClient.get<Coupon[]>(`/coupons/customer/${customerId}`);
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

const couponsApi = {
  getCoupons,
  getCoupon,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  validateCoupon,
  getCustomerCoupons,
};

export default couponsApi;
