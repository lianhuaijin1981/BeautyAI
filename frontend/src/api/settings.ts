/**
 * Settings API - BeautyAI Frontend
 *
 * System settings and configuration management endpoints
 */
import apiClient from './client';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ShopSettings {
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  logo?: string;
  businessHours: BusinessHours;
  timezone: string;
  currency: string;
  taxRate: number;
  description?: string;
}

export interface BusinessHours {
  monday: BusinessDay;
  tuesday: BusinessDay;
  wednesday: BusinessDay;
  thursday: BusinessDay;
  friday: BusinessDay;
  saturday: BusinessDay;
  sunday: BusinessDay;
}

export interface BusinessDay {
  isOpen: boolean;
  open?: string;
  close?: string;
  breakStart?: string;
  breakEnd?: string;
}

export interface NotificationSettings {
  appointmentReminder: boolean;
  appointmentReminderMinutes: number;
  newBookingNotification: boolean;
  cancellationNotification: boolean;
  dailySummaryEmail: boolean;
  marketingEmails: boolean;
  smsEnabled: boolean;
  emailEnabled: boolean;
}

export interface BookingSettings {
  advanceBookingDays: number;
  minBookingHours: number;
  maxBookingDays: number;
  allowSameDayBooking: boolean;
  slotDuration: number;
  bufferTime: number;
  maxConcurrentBookings: number;
  autoConfirm: boolean;
  requireDeposit: boolean;
  depositAmount?: number;
}

export interface IntegrationSettings {
  wechatEnabled: boolean;
  wechatAppId?: string;
  alipayEnabled: boolean;
  alipayAppId?: string;
  smsProvider?: string;
  smsApiKey?: string;
  emailProvider?: string;
  emailApiKey?: string;
}

export interface SystemSettings {
  shop: ShopSettings;
  notifications: NotificationSettings;
  booking: BookingSettings;
  integrations: IntegrationSettings;
}

// ─── API ─────────────────────────────────────────────────────────────────────

/**
 * Get all system settings
 */
export async function getSettings(): Promise<SystemSettings> {
  return apiClient.get<SystemSettings>('/settings');
}

/**
 * Get shop settings
 */
export async function getShopSettings(): Promise<ShopSettings> {
  return apiClient.get<ShopSettings>('/settings/shop');
}

/**
 * Update shop settings
 */
export async function updateShopSettings(data: Partial<ShopSettings>): Promise<ShopSettings> {
  return apiClient.patch<ShopSettings>('/settings/shop', data);
}

/**
 * Get notification settings
 */
export async function getNotificationSettings(): Promise<NotificationSettings> {
  return apiClient.get<NotificationSettings>('/settings/notifications');
}

/**
 * Update notification settings
 */
export async function updateNotificationSettings(data: Partial<NotificationSettings>): Promise<NotificationSettings> {
  return apiClient.patch<NotificationSettings>('/settings/notifications', data);
}

/**
 * Get booking settings
 */
export async function getBookingSettings(): Promise<BookingSettings> {
  return apiClient.get<BookingSettings>('/settings/booking');
}

/**
 * Update booking settings
 */
export async function updateBookingSettings(data: Partial<BookingSettings>): Promise<BookingSettings> {
  return apiClient.patch<BookingSettings>('/settings/booking', data);
}

/**
 * Get integration settings
 */
export async function getIntegrationSettings(): Promise<IntegrationSettings> {
  return apiClient.get<IntegrationSettings>('/settings/integrations');
}

/**
 * Update integration settings
 */
export async function updateIntegrationSettings(data: Partial<IntegrationSettings>): Promise<IntegrationSettings> {
  return apiClient.patch<IntegrationSettings>('/settings/integrations', data);
}

/**
 * Upload shop logo
 */
export async function uploadLogo(file: File): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append('logo', file);
  // Use native fetch for multipart/form-data to avoid Content-Type override
  const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api/v1';
  const token = localStorage.getItem('beautyai_access_token');
  const response = await fetch(`${baseUrl}/settings/shop/logo`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: formData,
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.message || 'Upload failed');
  }
  return response.json() as Promise<{ url: string }>;
}

/**
 * Get system info (version, status)
 */
export async function getSystemInfo(): Promise<SystemInfo> {
  return apiClient.get<SystemInfo>('/settings/system-info');
}

/**
 * Get audit log
 */
export async function getAuditLog(params?: { page?: number; pageSize?: number }): Promise<AuditLogResponse> {
  const query = buildQueryString(params);
  return apiClient.get<AuditLogResponse>(`/settings/audit-log${query}`);
}

// ─── Additional Types ────────────────────────────────────────────────────────

export interface SystemInfo {
  version: string;
  environment: string;
  uptime: number;
  databaseStatus: string;
  lastBackupAt?: string;
}

export interface AuditLogEntry {
  id: string;
  userId: string;
  userName: string;
  action: string;
  resource: string;
  details?: string;
  ipAddress?: string;
  createdAt: string;
}

export interface AuditLogResponse {
  items: AuditLogEntry[];
  total: number;
  page: number;
  pageSize: number;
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

const settingsApi = {
  getSettings,
  getShopSettings,
  updateShopSettings,
  getNotificationSettings,
  updateNotificationSettings,
  getBookingSettings,
  updateBookingSettings,
  getIntegrationSettings,
  updateIntegrationSettings,
  uploadLogo,
  getSystemInfo,
  getAuditLog,
};

export default settingsApi;
