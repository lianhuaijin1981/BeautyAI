/**
 * AI API - BeautyAI Frontend
 *
 * AI decision support and intelligent recommendation endpoints
 */
import apiClient from './client';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface AIRecommendation {
  id: string;
  type: 'SERVICE' | 'PRODUCT' | 'MARKETING' | 'STAFFING' | 'INVENTORY';
  title: string;
  description: string;
  confidence: number; // 0-1
  impact: 'HIGH' | 'MEDIUM' | 'LOW';
  actions: RecommendedAction[];
  dataSources: string[];
  generatedAt: string;
}

export interface RecommendedAction {
  label: string;
  description: string;
  targetId?: string;
  targetType?: string;
}

export interface ServiceRecommendation {
  serviceId: string;
  serviceName: string;
  categoryName: string;
  reason: string;
  confidence: number;
  estimatedRevenue: number;
  estimatedDemand: number;
}

export interface DemandForecast {
  date: string;
  predictedAppointments: number;
  predictedRevenue: number;
  confidenceInterval: {
    lower: number;
    upper: number;
  };
  factors: string[];
}

export interface CustomerSegment {
  segmentId: string;
  segmentName: string;
  description: string;
  customerCount: number;
  avgSpending: number;
  characteristics: string[];
  recommendedActions: string[];
}

export interface ChurnRiskCustomer {
  customerId: string;
  customerName: string;
  riskScore: number; // 0-1
  riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
  lastVisitDate: string;
  avgVisitInterval: number;
  reasons: string[];
  recommendedRetentionActions: string[];
}

export interface StaffingRecommendation {
  date: string;
  recommendedStaffCount: number;
  recommendedBeauticians: string[];
  predictedBusyHours: number[];
  reason: string;
}

export interface AIQueryParams {
  dateFrom?: string;
  dateTo?: string;
  limit?: number;
  [key: string]: unknown
}

export interface SmartScheduleInput {
  date: string;
  preferredBeauticianId?: string;
  preferredTimeRange?: {
    start: string;
    end: string;
  };
  serviceIds: string[];
  customerId?: string;
}

export interface SmartScheduleResult {
  suggestions: ScheduleSuggestion[];
  optimalTimeSlots: TimeSlotRecommendation[];
}

export interface ScheduleSuggestion {
  beauticianId: string;
  beauticianName: string;
  startTime: string;
  endTime: string;
  score: number;
  reason: string;
}

export interface TimeSlotRecommendation {
  time: string;
  availableBeauticians: string[];
  expectedWaitTime: number;
}

export interface SkinAnalysisInput {
  imageBase64: string;
  customerId?: string;
}

export interface SkinAnalysisResult {
  skinType: string;
  concerns: SkinConcern[];
  recommendedServices: string[];
  recommendedProducts: string[];
  confidence: number;
}

export interface SkinConcern {
  type: string;
  severity: 'MILD' | 'MODERATE' | 'SEVERE';
  description: string;
}

// ─── API ─────────────────────────────────────────────────────────────────────

/**
 * Get AI-powered business recommendations
 */
export async function getRecommendations(params?: AIQueryParams): Promise<AIRecommendation[]> {
  const query = buildQueryString(params);
  return apiClient.get<AIRecommendation[]>(`/ai/recommendations${query}`);
}

/**
 * Get service demand forecasting
 */
export async function getDemandForecast(days?: number): Promise<DemandForecast[]> {
  const query = days ? `?days=${days}` : '';
  return apiClient.get<DemandForecast[]>(`/ai/demand-forecast${query}`);
}

/**
 * Get intelligent service recommendations
 */
export async function getServiceRecommendations(params?: AIQueryParams): Promise<ServiceRecommendation[]> {
  const query = buildQueryString(params);
  return apiClient.get<ServiceRecommendation[]>(`/ai/service-recommendations${query}`);
}

/**
 * Get customer segmentation analysis
 */
export async function getCustomerSegments(): Promise<CustomerSegment[]> {
  return apiClient.get<CustomerSegment[]>('/ai/customer-segments');
}

/**
 * Get churn risk analysis for customers
 */
export async function getChurnRiskCustomers(params?: AIQueryParams): Promise<ChurnRiskCustomer[]> {
  const query = buildQueryString(params);
  return apiClient.get<ChurnRiskCustomer[]>(`/ai/churn-risk${query}`);
}

/**
 * Get smart staffing recommendations
 */
export async function getStaffingRecommendations(date?: string): Promise<StaffingRecommendation> {
  const query = date ? `?date=${date}` : '';
  return apiClient.get<StaffingRecommendation>(`/ai/staffing${query}`);
}

/**
 * Get smart schedule suggestions
 */
export async function getSmartSchedule(input: SmartScheduleInput): Promise<SmartScheduleResult> {
  return apiClient.post<SmartScheduleResult>('/ai/smart-schedule', input);
}

/**
 * Perform AI skin analysis
 */
export async function analyzeSkin(data: SkinAnalysisInput): Promise<SkinAnalysisResult> {
  return apiClient.post<SkinAnalysisResult>('/ai/skin-analysis', data);
}

/**
 * Ask AI assistant a question
 */
export async function askAI(question: string, context?: Record<string, unknown>): Promise<AIResponse> {
  return apiClient.post<AIResponse>('/ai/ask', { question, context });
}

/**
 * Get AI-generated report summary
 */
export async function getReportSummary(type: string, params?: AIQueryParams): Promise<ReportSummary> {
  const query = buildQueryString({ type, ...params });
  return apiClient.get<ReportSummary>(`/ai/report-summary${query}`);
}

// ─── Additional Types ────────────────────────────────────────────────────────

export interface AIResponse {
  answer: string;
  sources: string[];
  confidence: number;
  relatedQuestions: string[];
}

export interface ReportSummary {
  type: string;
  period: string;
  summary: string;
  keyMetrics: { label: string; value: string; change?: number }[];
  insights: string[];
  recommendations: string[];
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

const aiApi = {
  getRecommendations,
  getDemandForecast,
  getServiceRecommendations,
  getCustomerSegments,
  getChurnRiskCustomers,
  getStaffingRecommendations,
  getSmartSchedule,
  analyzeSkin,
  askAI,
  getReportSummary,
};

export default aiApi;
