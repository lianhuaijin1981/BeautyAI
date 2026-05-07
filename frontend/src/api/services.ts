/**
 * Services API - BeautyAI Frontend
 *
 * Beauty service/project management endpoints
 */
import apiClient from './client';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface Service {
  id: string;
  name: string;
  category: ServiceCategory;
  description?: string;
  price: number;
  duration: number; // minutes
  originalPrice?: number;
  coverImage?: string;
  images: string[];
  suitableSkin?: string[];
  contraindications?: string[];
  steps?: ServiceStep[];
  products?: ServiceProduct[];
  isRecommended: boolean;
  isActive: boolean;
  sortOrder: number;
  rating: number;
  reviewCount: number;
  totalBookings: number;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceCategory {
  id: string;
  name: string;
  icon?: string;
  sortOrder: number;
}

export interface ServiceStep {
  order: number;
  title: string;
  description?: string;
  duration: number;
}

export interface ServiceProduct {
  productId: string;
  name: string;
  quantity: number;
}

export interface CreateServiceData {
  name: string;
  categoryId: string;
  description?: string;
  price: number;
  duration: number;
  originalPrice?: number;
  coverImage?: string;
  images?: string[];
  suitableSkin?: string[];
  contraindications?: string[];
  steps?: ServiceStep[];
  products?: ServiceProduct[];
  sortOrder?: number;
}

export interface UpdateServiceData {
  name?: string;
  categoryId?: string;
  description?: string;
  price?: number;
  duration?: number;
  originalPrice?: number;
  coverImage?: string;
  images?: string[];
  suitableSkin?: string[];
  contraindications?: string[];
  steps?: ServiceStep[];
  products?: ServiceProduct[];
  isRecommended?: boolean;
  isActive?: boolean;
  sortOrder?: number;
}

export interface ServiceListResponse {
  items: Service[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ServiceQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
  categoryId?: string;
  isRecommended?: boolean;
  isActive?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  [key: string]: unknown
}

// ─── API ─────────────────────────────────────────────────────────────────────

/**
 * Get paginated service list
 */
export async function getServices(params?: ServiceQueryParams): Promise<ServiceListResponse> {
  const query = buildQueryString(params);
  return apiClient.get<ServiceListResponse>(`/services${query}`);
}

/**
 * Get a single service by ID
 */
export async function getService(id: string): Promise<Service> {
  return apiClient.get<Service>(`/services/${id}`);
}

/**
 * Create a new service
 */
export async function createService(data: CreateServiceData): Promise<Service> {
  return apiClient.post<Service>('/services', data);
}

/**
 * Update a service
 */
export async function updateService(id: string, data: UpdateServiceData): Promise<Service> {
  return apiClient.patch<Service>(`/services/${id}`, data);
}

/**
 * Delete a service
 */
export async function deleteService(id: string): Promise<void> {
  return apiClient.del<void>(`/services/${id}`);
}

/**
 * Get all service categories
 */
export async function getServiceCategories(): Promise<ServiceCategory[]> {
  return apiClient.get<ServiceCategory[]>('/services/categories');
}

/**
 * Create a service category
 */
export async function createServiceCategory(data: { name: string; icon?: string; sortOrder?: number }): Promise<ServiceCategory> {
  return apiClient.post<ServiceCategory>('/services/categories', data);
}

/**
 * Get recommended services
 */
export async function getRecommendedServices(limit?: number): Promise<Service[]> {
  const query = limit ? `?limit=${limit}` : '';
  return apiClient.get<Service[]>(`/services/recommended${query}`);
}

/**
 * Get service reviews
 */
export async function getServiceReviews(serviceId: string): Promise<ServiceReview[]> {
  return apiClient.get<ServiceReview[]>(`/services/${serviceId}/reviews`);
}

// ─── Additional Types ────────────────────────────────────────────────────────

export interface ServiceReview {
  id: string;
  serviceId: string;
  customerId: string;
  customerName: string;
  customerAvatar?: string;
  rating: number;
  content?: string;
  images?: string[];
  createdAt: string;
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

const servicesApi = {
  getServices,
  getService,
  createService,
  updateService,
  deleteService,
  getServiceCategories,
  createServiceCategory,
  getRecommendedServices,
  getServiceReviews,
};

export default servicesApi;
