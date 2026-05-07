import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request } from 'express';
import { CacheService } from './cache.service';

export interface CacheOptions {
  ttl?: number;
  keyPrefix?: string;
  excludePaths?: string[];
}

/**
 * Automatic cache interceptor for GET requests
 * - GET requests: cache response
 * - POST/PUT/PATCH/DELETE: invalidate related cache
 */
@Injectable()
export class CacheInterceptor implements NestInterceptor {
  private readonly logger = new Logger(CacheInterceptor.name);
  private readonly defaultTTL = 300; // 5 minutes

  // Path patterns that should not be cached
  private readonly excludePaths = [
    '/api/v1/auth/login',
    '/api/v1/auth/register',
    '/api/v1/auth/refresh',
    '/api/v1/auth/me',
    '/api/v1/export',
    '/api/v1/health',
  ];

  constructor(private readonly cacheService: CacheService) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest<Request>();
    const { method, originalUrl } = request;

    // Skip cache for excluded paths
    if (this.shouldSkipCache(originalUrl)) {
      return next.handle();
    }

    // Handle GET requests - try to return cached response
    if (method === 'GET') {
      return this.handleGetRequest(originalUrl, next);
    }

    // Handle mutating requests - invalidate cache after execution
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      return this.handleMutatingRequest(originalUrl, next);
    }

    return next.handle();
  }

  /**
   * Handle GET request with cache lookup
   */
  private async handleGetRequest(
    url: string,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const cacheKey = this.buildCacheKey('GET', url);

    try {
      const cached = await this.cacheService.get(cacheKey);
      if (cached !== null) {
        this.logger.debug(`Cache HIT for ${url}`);
        return of(cached);
      }
    } catch (error) {
      this.logger.warn(`Cache lookup error for ${url}: ${error.message}`);
    }

    return next.handle().pipe(
      tap(async (response) => {
        if (response !== null && response !== undefined) {
          try {
            await this.cacheService.set(cacheKey, response, this.defaultTTL);
            this.logger.debug(`Cache SET for ${url}`);
          } catch (error) {
            this.logger.warn(`Cache store error for ${url}: ${error.message}`);
          }
        }
      }),
    );
  }

  /**
   * Handle mutating request with cache invalidation
   */
  private handleMutatingRequest(
    url: string,
    next: CallHandler,
  ): Observable<any> {
    return next.handle().pipe(
      tap(async () => {
        try {
          await this.invalidateRelatedCaches(url);
        } catch (error) {
          this.logger.warn(`Cache invalidation error for ${url}: ${error.message}`);
        }
      }),
    );
  }

  /**
   * Check if request should skip cache
   */
  private shouldSkipCache(url: string): boolean {
    // Skip cache for excluded paths
    if (this.excludePaths.some((path) => url.includes(path))) {
      return true;
    }

    // Skip cache for requests with no-cache header
    // This would need the Request object, handled in intercept method
    return false;
  }

  /**
   * Build cache key from method and URL
   */
  private buildCacheKey(method: string, url: string): string {
    // Normalize URL - remove query params that don't affect data
    const urlObj = new URL(url, 'http://localhost');
    const searchParams = urlObj.searchParams;

    // Sort query params for consistent cache keys
    const sortedParams = Array.from(searchParams.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${v}`)
      .join('&');

    const baseUrl = urlObj.pathname;
    const cacheKey = sortedParams
      ? `http:${baseUrl}?${sortedParams}`
      : `http:${baseUrl}`;

    return `auto:${cacheKey}`;
  }

  /**
   * Invalidate caches related to the modified resource
   */
  private async invalidateRelatedCaches(url: string): Promise<void> {
    const urlObj = new URL(url, 'http://localhost');
    const path = urlObj.pathname;

    // Extract resource name from path
    const segments = path.split('/').filter(Boolean);
    if (segments.length < 2) return;

    // The resource is typically the second-to-last segment (e.g., /api/v1/appointments/123)
    const resourceIndex = segments.findIndex((s) =>
      [
        'appointments',
        'customers',
        'services',
        'orders',
        'beauticians',
        'coupons',
        'activities',
        'payroll',
        'performance',
        'attendance',
        'analytics',
        'users',
        'settings',
      ].includes(s),
    );

    if (resourceIndex === -1) return;

    const resource = segments[resourceIndex];

    // Invalidate resource-specific caches
    const invalidationMap: Record<string, () => Promise<void>> = {
      appointments: () =>
        this.cacheService.invalidateAppointmentSlots(),
      customers: () =>
        this.cacheService.invalidateCustomerList(),
      services: () =>
        this.cacheService.invalidateServiceList(),
      orders: () => this.cacheService.delPattern('orders:*'),
      beauticians: () => this.cacheService.delPattern('beauticians:*'),
      analytics: () =>
        this.cacheService.invalidateDashboardData(),
      payroll: () => this.cacheService.delPattern('payroll:*'),
      performance: () => this.cacheService.delPattern('performance:*'),
    };

    const invalidateFn = invalidationMap[resource];
    if (invalidateFn) {
      await invalidateFn();
      this.logger.debug(`Cache invalidated for resource: ${resource}`);
    }

    // Always invalidate dashboard data on any mutation
    await this.cacheService.invalidateDashboardData();
    await this.cacheService.invalidateAnalytics();
  }
}

/**
 * Factory function to create cache interceptor with custom options
 */
export function Cacheable(options: CacheOptions = {}) {
  return Injectable()(class extends CacheInterceptor {
    constructor(cacheService: CacheService) {
      super(cacheService);
      if (options.excludePaths) {
        this.excludePaths.push(...options.excludePaths);
      }
    }
  });
}
