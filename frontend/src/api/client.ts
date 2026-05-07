// API Client - BeautyAI
// Enhanced with request deduplication and response caching

const API_BASE_URL = "http://localhost:3001/api/v1"

function getToken(): string | null {
  return localStorage.getItem("access_token")
}

function setToken(token: string) {
  localStorage.setItem("access_token", token)
}

function removeToken() {
  localStorage.removeItem("access_token")
  localStorage.removeItem("refresh_token")
}

// ─── Request Deduplication ───────────────────────────────────────────────────

interface PendingRequest {
  promise: Promise<unknown>;
  timestamp: number;
}

const pendingRequests = new Map<string, PendingRequest>()
const DEDUP_WINDOW_MS = 500; // Requests within 500ms are deduplicated

function getRequestKey(endpoint: string, options: RequestInit): string {
  const method = options.method || 'GET';
  const body = options.body ? String(options.body) : '';
  return `${method}:${endpoint}:${body}`;
}

function cleanupStaleRequests() {
  const now = Date.now();
  for (const [key, request] of pendingRequests.entries()) {
    if (now - request.timestamp > DEDUP_WINDOW_MS * 2) {
      pendingRequests.delete(key);
    }
  }
}

// ─── Response Cache ──────────────────────────────────────────────────────────

interface CacheEntry<T> {
  data: T;
  expiry: number;
  etag?: string;
}

const responseCache = new Map<string, CacheEntry<unknown>>()

function getCacheKey(endpoint: string, options: RequestInit): string {
  const method = options.method || 'GET';
  return `${method}:${endpoint}`;
}

/**
 * Configure cache TTL per endpoint pattern.
 * Override this to customize caching behavior.
 */
const CACHE_TTL_CONFIG: { pattern: RegExp; ttl: number }[] = [
  { pattern: /^\/services/, ttl: 60_000 },       // 1 min
  { pattern: /^\/beauticians/, ttl: 60_000 },     // 1 min
  { pattern: /^\/appointments/, ttl: 30_000 },    // 30s (frequently changing)
  { pattern: /^\/customers/, ttl: 60_000 },       // 1 min
  { pattern: /^\/analytics/, ttl: 300_000 },      // 5 min (slow to change)
  { pattern: /^\/settings/, ttl: 300_000 },       // 5 min
  { pattern: /^\/activities/, ttl: 30_000 },      // 30s
  { pattern: /^\/coupons/, ttl: 120_000 },        // 2 min
];

const DEFAULT_CACHE_TTL = 30_000; // 30 seconds

function getCacheTTL(endpoint: string): number {
  for (const config of CACHE_TTL_CONFIG) {
    if (config.pattern.test(endpoint)) {
      return config.ttl;
    }
  }
  return DEFAULT_CACHE_TTL;
}

function isCacheable(endpoint: string, options: RequestInit): boolean {
  const method = options.method || 'GET';
  // Only cache GET requests
  if (method !== 'GET') return false;
  // Skip cache for auth-related endpoints
  if (endpoint.startsWith('/auth')) return false;
  return true;
}

// ─── Core request helper ─────────────────────────────────────────────────────

export interface ClientOptions extends RequestInit {
  /** Skip cache for this request */
  skipCache?: boolean;
  /** Custom cache TTL (ms) */
  cacheTTL?: number;
  /** Skip deduplication */
  skipDedup?: boolean;
  /** Timeout in ms */
  timeout?: number;
}

export async function client<T>(
  endpoint: string,
  options: ClientOptions = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`
  const {
    skipCache = false,
    cacheTTL,
    skipDedup = false,
    timeout = 30000,
    ...fetchOptions
  } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((fetchOptions.headers as Record<string, string>) || {}),
  }

  const token = getToken()
  if (token) {
    headers["Authorization"] = `Bearer ${token}`
  }

  const config: RequestInit = {
    ...fetchOptions,
    headers,
  }

  const requestKey = getRequestKey(endpoint, config);
  const cacheKey = getCacheKey(endpoint, config);

  // ─── Check cache (GET requests only) ───────────────────────────────────────

  if (!skipCache && isCacheable(endpoint, config)) {
    const cached = responseCache.get(cacheKey) as CacheEntry<T> | undefined;
    if (cached && Date.now() < cached.expiry) {
      return cached.data;
    }
  }

  // ─── Request Deduplication ─────────────────────────────────────────────────

  if (!skipDedup) {
    cleanupStaleRequests();

    const existing = pendingRequests.get(requestKey);
    if (existing && Date.now() - existing.timestamp < DEDUP_WINDOW_MS) {
      return existing.promise as Promise<T>;
    }
  }

  // ─── Execute Request ───────────────────────────────────────────────────────

  const promise = executeRequest<T>(url, endpoint, config, cacheKey, cacheTTL ?? getCacheTTL(endpoint), skipCache, timeout);

  if (!skipDedup) {
    pendingRequests.set(requestKey, { promise, timestamp: Date.now() });
    promise.finally(() => {
      // Clean up after a short delay to allow cache to be populated
      setTimeout(() => {
        pendingRequests.delete(requestKey);
      }, DEDUP_WINDOW_MS);
    });
  }

  return promise;
}

async function executeRequest<T>(
  url: string,
  endpoint: string,
  config: RequestInit,
  cacheKey: string,
  ttl: number,
  skipCache: boolean,
  timeout: number,
): Promise<T> {
  // const _startTime = performance.now();

  // Setup timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  // Merge abort signals if one is already provided
  const originalSignal = config.signal;
  if (originalSignal) {
    originalSignal.addEventListener('abort', () => controller.abort());
  }

  try {
    const response = await fetch(url, {
      ...config,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    // Handle 401 - Unauthorized
    if (response.status === 401) {
      removeToken()
      window.location.href = "/"
      throw new Error("Unauthorized")
    }

    // Handle non-OK responses
    if (!response.ok) {
      let errorMessage = `Request failed with status ${response.status}`
      try {
        const errorData = await response.json()
        errorMessage = errorData.message || errorData.error || errorMessage
      } catch {
        // ignore
      }
      throw new Error(errorMessage)
    }

    // Handle empty responses
    if (response.status === 204) {
      return undefined as T
    }

    const data = await response.json() as T;

    // ─── Store in cache ──────────────────────────────────────────────────────

    if (!skipCache && isCacheable(endpoint, config)) {
      // Check for ETag for future conditional requests
      const etag = response.headers.get('etag') || undefined;
      responseCache.set(cacheKey, {
        data,
        expiry: Date.now() + ttl,
        etag,
      });
    }

    return data;
  } catch (err: unknown) {
    clearTimeout(timeoutId);

    // Re-throw abort errors as timeouts
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error(`Request timeout after ${timeout}ms`);
    }

    throw err;
  }
}

// ─── Cache Management ────────────────────────────────────────────────────────

/**
 * Invalidate the cache for a specific endpoint.
 */
export function invalidateCache(endpoint: string): void {
  const keysToDelete: string[] = [];
  for (const key of responseCache.keys()) {
    if (key.includes(endpoint)) {
      keysToDelete.push(key);
    }
  }
  keysToDelete.forEach((k) => responseCache.delete(k));
}

/**
 * Invalidate all cached responses.
 */
export function clearCache(): void {
  responseCache.clear();
}

/**
 * Invalidate cache entries matching a pattern.
 */
export function invalidateCachePattern(pattern: RegExp): void {
  for (const key of responseCache.keys()) {
    if (pattern.test(key)) {
      responseCache.delete(key);
    }
  }
}

/**
 * Prefetch and cache a GET endpoint.
 */
export function prefetch<T>(endpoint: string): Promise<T> {
  return client<T>(endpoint, { method: 'GET' });
}

// ─── Auth helpers ────────────────────────────────────────────────────────────

export function login(token: string) {
  setToken(token)
}

export function logout() {
  removeToken()
  clearCache()
}

export function isAuthenticated(): boolean {
  return !!getToken()
}

export { getToken, setToken, removeToken }

// ─── apiClient object (used by existing API modules) ─────────────────────────

const apiClient = {
  get: async <T,>(url: string, options?: ClientOptions): Promise<T> => {
    return client<T>(url, { method: "GET", ...options })
  },
  post: async <T,>(url: string, data?: unknown, options?: ClientOptions): Promise<T> => {
    return client<T>(url, {
      method: "POST",
      body: data ? JSON.stringify(data) : undefined,
      ...options,
    })
  },
  patch: async <T,>(url: string, data?: unknown, options?: ClientOptions): Promise<T> => {
    return client<T>(url, {
      method: "PATCH",
      body: data ? JSON.stringify(data) : undefined,
      ...options,
    })
  },
  put: async <T,>(url: string, data?: unknown, options?: ClientOptions): Promise<T> => {
    return client<T>(url, {
      method: "PUT",
      body: data ? JSON.stringify(data) : undefined,
      ...options,
    })
  },
  del: async <T,>(url: string, options?: ClientOptions): Promise<T> => {
    return client<T>(url, { method: "DELETE", ...options })
  },
}

export default apiClient
