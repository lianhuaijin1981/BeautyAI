/**
 * Auth API - BeautyAI Frontend
 *
 * Authentication endpoints: register, login, logout, token refresh, password change, get current user
 */
import apiClient from './client';

// ─── Types ───────────────────────────────────────────────────────────────────

export type UserRole = 'CLIENT' | 'BEAUTICIAN' | 'ADMIN' | 'BOSS';

export interface User {
  id: string;
  phone: string;
  role: UserRole;
  name: string;
  status: string;
  avatar?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
}

export interface RegisterData {
  phone: string;
  password: string;
  name: string;
  role: UserRole;
}

// ─── API ─────────────────────────────────────────────────────────────────────

/**
 * Register a new user account
 */
export async function register(data: RegisterData): Promise<AuthResponse> {
  return apiClient.post<AuthResponse>('/auth/register', data);
}

/**
 * Login with phone and password
 */
export async function login(phone: string, password: string): Promise<AuthResponse> {
  return apiClient.post<AuthResponse>('/auth/login', { phone, password });
}

/**
 * Refresh access token using refresh token
 */
export async function refreshToken(refreshTokenValue: string): Promise<TokenResponse> {
  return apiClient.post<TokenResponse>('/auth/refresh', { refreshToken: refreshTokenValue });
}

/**
 * Logout current user
 */
export async function logout(): Promise<void> {
  return apiClient.post<void>('/auth/logout', {});
}

/**
 * Change password for current user
 */
export async function changePassword(oldPassword: string, newPassword: string): Promise<void> {
  return apiClient.patch<void>('/auth/change-password', { oldPassword, newPassword });
}

/**
 * Get current authenticated user profile
 */
export async function getMe(): Promise<User> {
  return apiClient.get<User>('/auth/me');
}

// ─── Default export ──────────────────────────────────────────────────────────

const authApi = {
  register,
  login,
  refreshToken,
  logout,
  changePassword,
  getMe,
};

export default authApi;
