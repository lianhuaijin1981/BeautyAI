/**
 * Orders API - BeautyAI Frontend
 *
 * Order/payment management endpoints
 */
import apiClient from './client';

// ─── Types ───────────────────────────────────────────────────────────────────

export type OrderStatus =
  | 'PENDING'
  | 'PAID'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'REFUNDED'
  | 'CANCELLED';

export type PaymentMethod =
  | 'CASH'
  | 'WECHAT'
  | 'ALIPAY'
  | 'CARD'
  | 'MEMBERSHIP';

export interface Order {
  id: string;
  orderNo: string;
  customerId: string;
  customerName: string;
  beauticianId?: string;
  beauticianName?: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  status: OrderStatus;
  paymentMethod?: PaymentMethod;
  paidAt?: string;
  note?: string;
  refundReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  type: 'SERVICE' | 'PRODUCT' | 'PACKAGE';
  itemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  discount?: number;
}

export interface CreateOrderData {
  customerId: string;
  beauticianId?: string;
  items: {
    type: 'SERVICE' | 'PRODUCT' | 'PACKAGE';
    itemId: string;
    quantity: number;
    unitPrice: number;
    discount?: number;
  }[];
  paymentMethod?: PaymentMethod;
  couponCode?: string;
  note?: string;
}

export interface OrderListResponse {
  items: Order[];
  total: number;
  page: number;
  pageSize: number;
  summary: {
    totalRevenue: number;
    totalOrders: number;
  };
}

export interface OrderQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  customerId?: string;
  beauticianId?: string;
  dateFrom?: string;
  dateTo?: string;
  paymentMethod?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  [key: string]: unknown
}

// ─── API ─────────────────────────────────────────────────────────────────────

/**
 * Get paginated order list
 */
export async function getOrders(params?: OrderQueryParams): Promise<OrderListResponse> {
  const query = buildQueryString(params);
  return apiClient.get<OrderListResponse>(`/orders${query}`);
}

/**
 * Get a single order by ID
 */
export async function getOrder(id: string): Promise<Order> {
  return apiClient.get<Order>(`/orders/${id}`);
}

/**
 * Create a new order
 */
export async function createOrder(data: CreateOrderData): Promise<Order> {
  return apiClient.post<Order>('/orders', data);
}

/**
 * Process payment for an order
 */
export async function payOrder(id: string, paymentMethod: PaymentMethod): Promise<Order> {
  return apiClient.post<Order>(`/orders/${id}/pay`, { paymentMethod });
}

/**
 * Cancel an order
 */
export async function cancelOrder(id: string, reason?: string): Promise<Order> {
  return apiClient.patch<Order>(`/orders/${id}/cancel`, { reason });
}

/**
 * Refund an order
 */
export async function refundOrder(id: string, reason: string): Promise<Order> {
  return apiClient.post<Order>(`/orders/${id}/refund`, { reason });
}

/**
 * Get order receipt
 */
export async function getOrderReceipt(id: string): Promise<OrderReceipt> {
  return apiClient.get<OrderReceipt>(`/orders/${id}/receipt`);
}

/**
 * Get today's order summary
 */
export async function getTodayOrders(): Promise<TodayOrderSummary> {
  return apiClient.get<TodayOrderSummary>('/orders/today');
}

// ─── Additional Types ────────────────────────────────────────────────────────

export interface OrderReceipt {
  orderNo: string;
  date: string;
  customerName: string;
  items: { name: string; qty: number; price: number }[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: string;
  shopName: string;
  shopAddress: string;
}

export interface TodayOrderSummary {
  totalOrders: number;
  totalRevenue: number;
  paidOrders: number;
  pendingOrders: number;
  refundedOrders: number;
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

const ordersApi = {
  getOrders,
  getOrder,
  createOrder,
  payOrder,
  cancelOrder,
  refundOrder,
  getOrderReceipt,
  getTodayOrders,
};

export default ordersApi;
