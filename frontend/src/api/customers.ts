/**
 * Customers API - BeautyAI Frontend
 *
 * Customer management endpoints (for admin/beautician use)
 */
import apiClient from './client';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  avatar?: string;
  birthday?: string;
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  address?: string;
  note?: string;
  totalVisits: number;
  totalSpent: number;
  lastVisitAt?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'BLOCKED';
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateCustomerData {
  name: string;
  phone: string;
  email?: string;
  birthday?: string;
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  address?: string;
  note?: string;
  tags?: string[];
}

export interface UpdateCustomerData {
  name?: string;
  phone?: string;
  email?: string;
  birthday?: string;
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  address?: string;
  note?: string;
  tags?: string[];
  status?: 'ACTIVE' | 'INACTIVE' | 'BLOCKED';
}

export interface CustomerListResponse {
  items: Customer[];
  total: number;
  page: number;
  pageSize: number;
}

export interface CustomerQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  tag?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  [key: string]: unknown
}

// ─── API ─────────────────────────────────────────────────────────────────────

/**
 * Get paginated customer list
 */
export async function getCustomers(params?: CustomerQueryParams): Promise<CustomerListResponse> {
  const query = buildQueryString(params);
  return apiClient.get<CustomerListResponse>(`/customers${query}`);
}

/**
 * Get a single customer by ID
 */
export async function getCustomer(id: string): Promise<Customer> {
  return apiClient.get<Customer>(`/customers/${id}`);
}

/**
 * Create a new customer
 */
export async function createCustomer(data: CreateCustomerData): Promise<Customer> {
  return apiClient.post<Customer>('/customers', data);
}

/**
 * Update a customer
 */
export async function updateCustomer(id: string, data: UpdateCustomerData): Promise<Customer> {
  return apiClient.patch<Customer>(`/customers/${id}`, data);
}

/**
 * Delete a customer
 */
export async function deleteCustomer(id: string): Promise<void> {
  return apiClient.del<void>(`/customers/${id}`);
}

/**
 * Get customer visit history
 */
export async function getCustomerVisits(customerId: string): Promise<CustomerVisit[]> {
  return apiClient.get<CustomerVisit[]>(`/customers/${customerId}/visits`);
}

/**
 * Get customer purchase history
 */
export async function getCustomerPurchases(customerId: string): Promise<CustomerPurchase[]> {
  return apiClient.get<CustomerPurchase[]>(`/customers/${customerId}/purchases`);
}

// ─── Additional Types ────────────────────────────────────────────────────────

export interface CustomerVisit {
  id: string;
  customerId: string;
  date: string;
  serviceName: string;
  beauticianName: string;
  amount: number;
  note?: string;
}

export interface CustomerPurchase {
  id: string;
  customerId: string;
  date: string;
  itemName: string;
  quantity: number;
  totalAmount: number;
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

const customersApi = {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  getCustomerVisits,
  getCustomerPurchases,
};

export default customersApi;
