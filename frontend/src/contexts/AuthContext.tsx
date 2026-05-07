/**
 * AuthContext - BeautyAI Frontend
 *
 * Global authentication state management using React Context + useReducer.
 * Handles login, register, logout, token refresh, and user profile.
 */
import React, { createContext, useReducer, useCallback, useEffect, useRef } from 'react';
import {
  login as loginApi,
  register as registerApi,
  logout as logoutApi,
  changePassword as changePasswordApi,
  getMe,
  refreshToken,
} from '@/api/auth';
import type { User, RegisterData } from '@/api/auth';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
}

export type AuthAction =
  | { type: 'LOGIN'; payload: { user: User } }
  | { type: 'LOGOUT' }
  | { type: 'SET_USER'; payload: { user: User | null } }
  | { type: 'SET_LOADING'; payload: { isLoading: boolean } }
  | { type: 'SET_INITIALIZED'; payload: { isInitialized: boolean } }
  | { type: 'SET_ERROR'; payload: { error: string | null } }
  | { type: 'UPDATE_USER'; payload: { updates: Partial<User> } }
  | { type: 'CLEAR_ERROR' };

export interface AuthContextValue extends AuthState {
  login: (phone: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  changePassword: (oldPassword: string, newPassword: string) => Promise<void>;
  refreshUser: () => Promise<void>;
  hasRole: (roles: string[]) => boolean;
  clearError: () => void;
}

// ─── Reducer ─────────────────────────────────────────────────────────────────

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,
  error: null,
};

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'LOGIN':
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      };
    case 'SET_USER':
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: !!action.payload.user,
      };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload.isLoading };
    case 'SET_INITIALIZED':
      return { ...state, isInitialized: action.payload.isInitialized };
    case 'SET_ERROR':
      return { ...state, error: action.payload.error, isLoading: false };
    case 'UPDATE_USER':
      return {
        ...state,
        user: state.user ? { ...state.user, ...action.payload.updates } : null,
      };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    default:
      return state;
  }
}

// ─── Context ─────────────────────────────────────────────────────────────────

export const AuthContext = createContext<AuthContextValue | null>(null);

// ─── Provider ────────────────────────────────────────────────────────────────

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, dispatch] = useReducer(authReducer, initialState);
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Token Refresh ─────────────────────────────────────────────────────────

  const scheduleTokenRefresh = useCallback((expiresIn: number) => {
    // Refresh 60 seconds before expiry
    const refreshDelay = Math.max((expiresIn - 60) * 1000, 5000);

    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current);
    }

    refreshTimerRef.current = setTimeout(async () => {
      const rt = localStorage.getItem("refresh_token");
      if (!rt) {
        dispatch({ type: 'LOGOUT' });
        return;
      }
      try {
        const response = await refreshToken(rt);
        localStorage.setItem("access_token", response.accessToken); localStorage.setItem("refresh_token", response.refreshToken);
        scheduleTokenRefresh(response.expiresIn);
      } catch {
        // Refresh failed, clear everything
        localStorage.removeItem("access_token"); localStorage.removeItem("refresh_token");
        dispatch({ type: 'LOGOUT' });
      }
    }, refreshDelay);
  }, []);

  const clearRefreshTimer = useCallback(() => {
    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }
  }, []);

  // ── Initialize: restore session from localStorage ────────────────────────

  useEffect(() => {
    let cancelled = false;

    async function init() {
      const token = localStorage.getItem("access_token");
      if (!token) {
        if (!cancelled) {
          dispatch({ type: 'SET_INITIALIZED', payload: { isInitialized: true } });
        }
        return;
      }

      dispatch({ type: 'SET_LOADING', payload: { isLoading: true } });
      try {
        const user = await getMe();
        if (!cancelled) {
          dispatch({ type: 'SET_USER', payload: { user } });
          dispatch({ type: 'SET_INITIALIZED', payload: { isInitialized: true } });
          // Assume token expires in 1 hour if we don't know
          scheduleTokenRefresh(3600);
        }
      } catch {
        localStorage.removeItem("access_token"); localStorage.removeItem("refresh_token");
        if (!cancelled) {
          dispatch({ type: 'SET_INITIALIZED', payload: { isInitialized: true } });
        }
      } finally {
        if (!cancelled) {
          dispatch({ type: 'SET_LOADING', payload: { isLoading: false } });
        }
      }
    }

    init();

    return () => {
      cancelled = true;
      clearRefreshTimer();
    };
  }, [scheduleTokenRefresh, clearRefreshTimer]);

  // ── Actions ───────────────────────────────────────────────────────────────

  const login = useCallback(
    async (phone: string, password: string) => {
      dispatch({ type: 'SET_LOADING', payload: { isLoading: true } });
      dispatch({ type: 'CLEAR_ERROR' });
      try {
        const response = await loginApi(phone, password);
        localStorage.setItem("access_token", response.accessToken); localStorage.setItem("refresh_token", response.refreshToken);
        dispatch({
          type: 'LOGIN',
          payload: { user: response.user },
        });
        scheduleTokenRefresh(response.expiresIn);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : '登录失败，请检查手机号和密码';
        dispatch({ type: 'SET_ERROR', payload: { error: message } });
        throw err;
      }
    },
    [scheduleTokenRefresh],
  );

  const register = useCallback(
    async (data: RegisterData) => {
      dispatch({ type: 'SET_LOADING', payload: { isLoading: true } });
      dispatch({ type: 'CLEAR_ERROR' });
      try {
        const response = await registerApi(data);
        localStorage.setItem("access_token", response.accessToken); localStorage.setItem("refresh_token", response.refreshToken);
        dispatch({
          type: 'LOGIN',
          payload: { user: response.user },
        });
        scheduleTokenRefresh(response.expiresIn);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : '注册失败，请检查信息';
        dispatch({ type: 'SET_ERROR', payload: { error: message } });
        throw err;
      }
    },
    [scheduleTokenRefresh],
  );

  const logout = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: { isLoading: true } });
    try {
      await logoutApi();
    } catch {
      // Ignore API errors during logout
    } finally {
      localStorage.removeItem("access_token"); localStorage.removeItem("refresh_token");
      clearRefreshTimer();
      dispatch({ type: 'LOGOUT' });
    }
  }, [clearRefreshTimer]);

  const changePassword = useCallback(async (oldPassword: string, newPassword: string) => {
    dispatch({ type: 'SET_LOADING', payload: { isLoading: true } });
    dispatch({ type: 'CLEAR_ERROR' });
    try {
      await changePasswordApi(oldPassword, newPassword);
      dispatch({ type: 'SET_LOADING', payload: { isLoading: false } });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : '密码修改失败';
      dispatch({ type: 'SET_ERROR', payload: { error: message } });
      throw err;
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const user = await getMe();
      dispatch({ type: 'SET_USER', payload: { user } });
    } catch {
      localStorage.removeItem("access_token"); localStorage.removeItem("refresh_token");
      dispatch({ type: 'LOGOUT' });
    }
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  const hasRole = useCallback(
    (roles: string[]): boolean => {
      if (!state.user) return false;
      return roles.includes(state.user.role);
    },
    [state.user],
  );

  // ─── Value ─────────────────────────────────────────────────────────────────

  const value: AuthContextValue = {
    ...state,
    login,
    register,
    logout,
    changePassword,
    refreshUser,
    hasRole,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ─── Default export ──────────────────────────────────────────────────────────

// export removed - already exported as function;
export default AuthProvider;