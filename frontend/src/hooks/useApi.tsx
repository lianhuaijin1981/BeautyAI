/**
 * useApi Hook - BeautyAI Frontend
 *
 * Generic data fetching hooks that wrap async API calls with
 * automatic loading state, error handling, and SWR-style caching support.
 *
 * Enhancements:
 * - In-memory LRU cache with configurable TTL
 * - staleTime / cacheTime controls for SWR behavior
 * - Automatic deduping of concurrent requests
 */
import { useState, useEffect, useCallback, useRef, type ReactNode } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface UseQueryResult<T> {
  data: T | undefined;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: () => void;
  isFetching: boolean;
}

export interface UseMutationResult<T, D = unknown> {
  data: T | null;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  mutate: (data: D) => Promise<T | undefined>;
  mutateAsync: (data: D) => Promise<T | undefined>;
  reset: () => void;
}

export interface UseQueryOptions<T = unknown> {
  enabled?: boolean;
  deps?: unknown[];
  staleTime?: number;   // ms — data considered fresh for this duration (default: 0)
  cacheTime?: number;   // ms — how long to keep data in cache after unused (default: 60_000)
  onSuccess?: (data: T) => void;
  onError?: (error: Error) => void;
}

interface UseQueryOptionsInternal<T> extends UseQueryOptions<T> {}

export interface UseMutationOptions<T, D = unknown> {
  onSuccess?: (data: T, variables: D) => void;
  onError?: (error: Error, variables: D) => void;
  onSettled?: () => void;
}

// ─── Cache Entry Type ────────────────────────────────────────────────────────

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}

// ─── In-Memory LRU Cache ─────────────────────────────────────────────────────

class QueryCache {
  private cache = new Map<string, CacheEntry<unknown>>();
  private maxSize: number;

  constructor(maxSize = 50) {
    this.maxSize = maxSize;
  }

  get<T>(key: string): CacheEntry<T> | undefined {
    const entry = this.cache.get(key) as CacheEntry<T> | undefined;
    if (!entry) return undefined;

    // Evict expired entries on read
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return undefined;
    }

    // Promote to most-recently-used by re-inserting
    this.cache.delete(key);
    this.cache.set(key, entry as CacheEntry<unknown>);
    return entry;
  }

  set<T>(key: string, data: T, cacheTime: number): void {
    // Evict oldest if at capacity
    if (this.cache.size >= this.maxSize && !this.cache.has(key)) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey !== undefined) {
        this.cache.delete(oldestKey);
      }
    }

    const now = Date.now();
    this.cache.set(key, {
      data,
      timestamp: now,
      expiresAt: now + cacheTime,
    });
  }

  invalidate(key: string): boolean {
    return this.cache.delete(key);
  }

  invalidatePattern(pattern: RegExp): void {
    for (const key of this.cache.keys()) {
      if (pattern.test(key)) {
        this.cache.delete(key);
      }
    }
  }

  clear(): void {
    this.cache.clear();
  }
}

// ─── Global Cache Instance ───────────────────────────────────────────────────

const globalCache = new QueryCache(50);

// ─── Request Deduplication ───────────────────────────────────────────────────

const pendingRequests = new Map<string, Promise<unknown>>();

async function dedupedRequest<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const existing = pendingRequests.get(key) as Promise<T> | undefined;
  if (existing) return existing;

  const promise = fetcher().finally(() => {
    pendingRequests.delete(key);
  });

  pendingRequests.set(key, promise);
  return promise;
}

// ─── useQuery with SWR Caching ───────────────────────────────────────────────

/**
 * Fetch data with automatic loading/error states and SWR-style caching.
 *
 * @param key - Unique cache key for this query
 * @param fetcher - Function that returns a Promise
 * @param options - Query options (enabled, deps, staleTime, cacheTime, callbacks)
 *
 * SWR Behavior:
 *   - staleTime=0:     Always re-fetch (data stale immediately)
 *   - staleTime=60000: Use cached data for 1 min, no re-fetch
 *   - cacheTime=60000: Keep data in cache for 1 min after last use
 */
export function useQuery<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: UseQueryOptionsInternal<T> = {},
): UseQueryResult<T> {
  const {
    enabled = true,
    deps = [],
    staleTime = 0,
    cacheTime = 60_000,
    onSuccess,
    onError,
  } = options;

  const cachedEntry = globalCache.get<T>(key);
  const [data, setData] = useState<T | undefined>(cachedEntry?.data);
  const [isLoading, setIsLoading] = useState(!cachedEntry && enabled);
  const [isFetching, setIsFetching] = useState(false);
  const [isError, setIsError] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const isMountedRef = useRef(true);
  const keyRef = useRef(key);

  keyRef.current = key;

  const execute = useCallback(
    async (options?: { force?: boolean }) => {
      const force = options?.force ?? false;

      // Check cache freshness
      const entry = globalCache.get<T>(key);
      const isStale = !entry || Date.now() > entry.timestamp + staleTime;

      // Serve from cache if fresh and not forced
      if (!force && entry && !isStale) {
        setData(entry.data);
        setIsLoading(false);
        setIsFetching(false);
        onSuccess?.(entry.data);
        return entry.data;
      }

      // Show fetching state (background refresh)
      if (entry) {
        setIsFetching(true);
      } else {
        setIsLoading(true);
      }
      setIsError(false);
      setError(null);

      try {
        const result = await dedupedRequest(key, fetcher);

        if (isMountedRef.current && keyRef.current === key) {
          setData(result);
          setError(null);
          setIsError(false);
          globalCache.set(key, result, cacheTime);
          onSuccess?.(result);
        }
        return result;
      } catch (err: unknown) {
        const errorObj = err instanceof Error ? err : new Error(String(err));
        if (isMountedRef.current && keyRef.current === key) {
          setError(errorObj);
          setIsError(true);
          // Keep stale data on error if available
          if (!entry) {
            setData(undefined);
          }
          onError?.(errorObj);
        }
        throw err;
      } finally {
        if (isMountedRef.current && keyRef.current === key) {
          setIsLoading(false);
          setIsFetching(false);
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key, fetcher, staleTime, cacheTime, onSuccess, onError],
  );

  useEffect(() => {
    isMountedRef.current = true;
    if (enabled) {
      execute().catch(() => {
        // Error already handled in execute
      });
    }
    return () => {
      isMountedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, key, execute, ...deps]);

  const refetch = useCallback(() => {
    return execute({ force: true }).catch(() => {
      // Error already handled in execute
    });
  }, [execute]);

  return { data, isLoading, isError, error, refetch, isFetching };
}

// ─── useMutation ─────────────────────────────────────────────────────────────

/**
 * Execute a mutation (POST/PUT/PATCH/DELETE) with loading/error states.
 *
 * @param mutator - Function that receives data and returns a Promise
 * @param options - Optional callbacks for success/error
 */
export function useMutation<T, D = unknown>(
  mutator: (data: D) => Promise<T>,
  options?: UseMutationOptions<T, D>,
): UseMutationResult<T, D> {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const mutateAsync = useCallback(
    async (payload: D): Promise<T | undefined> => {
      setIsLoading(true);
      setIsError(false);
      setError(null);
      try {
        const result = await mutator(payload);
        if (isMountedRef.current) {
          setData(result);
          setError(null);
          setIsError(false);
        }
        options?.onSuccess?.(result, payload);
        return result;
      } catch (err: unknown) {
        const errorObj = err instanceof Error ? err : new Error(String(err));
        if (isMountedRef.current) {
          setError(errorObj);
          setIsError(true);
          setData(null);
        }
        options?.onError?.(errorObj, payload);
        return undefined;
      } finally {
        if (isMountedRef.current) {
          setIsLoading(false);
        }
        options?.onSettled?.();
      }
    },
    [mutator, options],
  );

  const mutate = useCallback(
    (payload: D): Promise<T | undefined> => {
      return mutateAsync(payload);
    },
    [mutateAsync],
  );

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setIsLoading(false);
    setIsError(false);
  }, []);

  return { data, isLoading, isError, error, mutate, mutateAsync, reset };
}

// ─── Cache Utilities ─────────────────────────────────────────────────────────

/**
 * Programmatically invalidate a query cache entry.
 */
export function invalidateQuery(key: string): void {
  globalCache.invalidate(key);
}

/**
 * Invalidate all queries matching a pattern.
 */
export function invalidateQueries(pattern: RegExp): void {
  globalCache.invalidatePattern(pattern);
}

/**
 * Prefetch a query into the cache before it's needed.
 */
export function prefetchQuery<T>(
  key: string,
  fetcher: () => Promise<T>,
  cacheTime = 60_000,
): Promise<T> {
  return dedupedRequest(key, fetcher).then((result) => {
    globalCache.set(key, result, cacheTime);
    return result;
  });
}

// ─── Skeleton Loading Components ─────────────────────────────────────────────

export function DashboardSkeleton(): ReactNode {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Skeleton className="col-span-2 h-80 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
      <Skeleton className="h-64 rounded-xl" />
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }): ReactNode {
  return (
    <div className="space-y-3">
      <Skeleton className="h-10 w-full rounded-lg" />
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-12 w-full rounded-lg" />
      ))}
    </div>
  );
}

export function CardGridSkeleton({ count = 6 }: { count?: number }): ReactNode {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className="h-48 rounded-xl" />
      ))}
    </div>
  );
}

// ─── Default exports ─────────────────────────────────────────────────────────

export default { useQuery, useMutation };
