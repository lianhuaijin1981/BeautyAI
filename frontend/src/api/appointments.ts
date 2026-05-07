/**
 * Appointments API - BeautyAI Frontend
 *
 * Appointment booking and management endpoints
 */
import apiClient from './client';

// ─── Types ───────────────────────────────────────────────────────────────────

export type AppointmentStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'NO_SHOW';

export interface Appointment {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  beauticianId?: string;
  beauticianName?: string;
  serviceId: string;
  serviceName: string;
  servicePrice: number;
  serviceDuration: number;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  status: AppointmentStatus;
  note?: string;
  source: 'ONLINE' | 'OFFLINE' | 'PHONE' | 'WECHAT';
  cancellationReason?: string;
  isPaid: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAppointmentData {
  customerId: string;
  beauticianId?: string;
  serviceId: string;
  date: string;
  startTime: string;
  note?: string;
  source?: 'ONLINE' | 'OFFLINE' | 'PHONE' | 'WECHAT';
}

export interface UpdateAppointmentData {
  beauticianId?: string;
  serviceId?: string;
  date?: string;
  startTime?: string;
  note?: string;
  status?: AppointmentStatus;
  cancellationReason?: string;
}

export interface AppointmentListResponse {
  items: Appointment[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AppointmentQueryParams {
  page?: number;
  pageSize?: number;
  customerId?: string;
  beauticianId?: string;
  serviceId?: string;
  status?: string;
  date?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  [key: string]: unknown
}

export interface TimeSlot {
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  beauticianId?: string;
  reason?: string;
}

// ─── API ─────────────────────────────────────────────────────────────────────

/**
 * Get paginated appointment list
 */
export async function getAppointments(params?: AppointmentQueryParams): Promise<AppointmentListResponse> {
  const query = buildQueryString(params);
  return apiClient.get<AppointmentListResponse>(`/appointments${query}`);
}

/**
 * Get a single appointment by ID
 */
export async function getAppointment(id: string): Promise<Appointment> {
  return apiClient.get<Appointment>(`/appointments/${id}`);
}

/**
 * Create a new appointment
 */
export async function createAppointment(data: CreateAppointmentData): Promise<Appointment> {
  return apiClient.post<Appointment>('/appointments', data);
}

/**
 * Update an appointment
 */
export async function updateAppointment(id: string, data: UpdateAppointmentData): Promise<Appointment> {
  return apiClient.patch<Appointment>(`/appointments/${id}`, data);
}

/**
 * Cancel an appointment
 */
export async function cancelAppointment(id: string, reason?: string): Promise<Appointment> {
  return apiClient.patch<Appointment>(`/appointments/${id}/cancel`, { cancellationReason: reason });
}

/**
 * Confirm a pending appointment
 */
export async function confirmAppointment(id: string): Promise<Appointment> {
  return apiClient.patch<Appointment>(`/appointments/${id}/confirm`, {});
}

/**
 * Mark appointment as completed
 */
export async function completeAppointment(id: string): Promise<Appointment> {
  return apiClient.patch<Appointment>(`/appointments/${id}/complete`, {});
}

/**
 * Delete an appointment
 */
export async function deleteAppointment(id: string): Promise<void> {
  return apiClient.del<void>(`/appointments/${id}`);
}

/**
 * Get available time slots for a date and service
 */
export async function getAvailableSlots(
  date: string,
  serviceId: string,
  beauticianId?: string,
): Promise<TimeSlot[]> {
  const query = buildQueryString({ date, serviceId, beauticianId });
  return apiClient.get<TimeSlot[]>(`/appointments/slots${query}`);
}

/**
 * Get today's appointment summary
 */
export async function getTodayAppointments(): Promise<Appointment[]> {
  return apiClient.get<Appointment[]>('/appointments/today');
}

/**
 * Get upcoming appointments for a customer
 */
export async function getCustomerUpcomingAppointments(customerId: string): Promise<Appointment[]> {
  return apiClient.get<Appointment[]>(`/appointments/upcoming?customerId=${customerId}`);
}

/**
 * Get appointment calendar data for a date range
 */
export async function getAppointmentCalendar(
  dateFrom: string,
  dateTo: string,
  beauticianId?: string,
): Promise<CalendarDay[]> {
  const query = buildQueryString({ dateFrom, dateTo, beauticianId });
  return apiClient.get<CalendarDay[]>(`/appointments/calendar${query}`);
}

// ─── Additional Types ────────────────────────────────────────────────────────

export interface CalendarDay {
  date: string;
  appointments: number;
  totalSlots: number;
  isFull: boolean;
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

const appointmentsApi = {
  getAppointments,
  getAppointment,
  createAppointment,
  updateAppointment,
  cancelAppointment,
  confirmAppointment,
  completeAppointment,
  deleteAppointment,
  getAvailableSlots,
  getTodayAppointments,
  getCustomerUpcomingAppointments,
  getAppointmentCalendar,
};

export default appointmentsApi;
