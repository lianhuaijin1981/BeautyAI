import { Injectable, Logger } from '@nestjs/common';
import { InjectRedis } from '@nestjs-modules/ioredis';
import { Redis } from 'ioredis';

export interface DashboardData {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalAppointments: number;
  todayAppointments: number;
  pendingAppointments: number;
  revenueTrend: Array<{ date: string; amount: number }>;
  popularServices: Array<{ name: string; count: number }>;
}

export interface CachedService {
  id: string;
  name: string;
  price: number;
  duration: number;
  category: string;
}

@Injectable()
export class CacheService {
  private readonly logger = new Logger(CacheService.name);
  private readonly DEFAULT_TTL = 3600; // 1 hour

  constructor(@InjectRedis() private readonly redis: Redis) {}

  /**
   * Get value from cache by key
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      const value = await this.redis.get(key);
      if (!value) return null;
      return JSON.parse(value) as T;
    } catch (error) {
      this.logger.error(`Cache get error for key "${key}": ${error.message}`);
      return null;
    }
  }

  /**
   * Set value in cache with optional TTL (seconds)
   */
  async set(key: string, value: any, ttl?: number): Promise<void> {
    try {
      const serialized = JSON.stringify(value);
      const expireTime = ttl ?? this.DEFAULT_TTL;
      await this.redis.setex(key, expireTime, serialized);
    } catch (error) {
      this.logger.error(`Cache set error for key "${key}": ${error.message}`);
    }
  }

  /**
   * Delete value from cache
   */
  async del(key: string): Promise<void> {
    try {
      await this.redis.del(key);
    } catch (error) {
      this.logger.error(`Cache del error for key "${key}": ${error.message}`);
    }
  }

  /**
   * Delete multiple keys by pattern (use with caution in production)
   */
  async delPattern(pattern: string): Promise<void> {
    try {
      const keys = await this.redis.keys(pattern);
      if (keys.length > 0) {
        await this.redis.del(...keys);
        this.logger.debug(`Deleted ${keys.length} keys matching "${pattern}"`);
      }
    } catch (error) {
      this.logger.error(`Cache delPattern error for "${pattern}": ${error.message}`);
    }
  }

  /**
   * Get value from cache or compute and cache it
   */
  async getOrSet<T>(
    key: string,
    factory: () => Promise<T>,
    ttl?: number,
  ): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) {
      this.logger.debug(`Cache hit for key "${key}"`);
      return cached;
    }

    this.logger.debug(`Cache miss for key "${key}"`);
    const value = await factory();
    await this.set(key, value, ttl);
    return value;
  }

  /**
   * Check if key exists in cache
   */
  async exists(key: string): Promise<boolean> {
    try {
      const result = await this.redis.exists(key);
      return result === 1;
    } catch (error) {
      this.logger.error(`Cache exists error for key "${key}": ${error.message}`);
      return false;
    }
  }

  /**
   * Get remaining TTL for a key
   */
  async ttl(key: string): Promise<number> {
    try {
      return await this.redis.ttl(key);
    } catch (error) {
      this.logger.error(`Cache ttl error for key "${key}": ${error.message}`);
      return -1;
    }
  }

  // ==================== Business-specific cache methods ====================

  /**
   * Cache dashboard summary data (5 minutes TTL)
   */
  async cacheDashboardData(data: DashboardData): Promise<void> {
    await this.set('dashboard:summary', data, 300);
  }

  /**
   * Get cached dashboard summary data
   */
  async getDashboardData(): Promise<DashboardData | null> {
    return this.get<DashboardData>('dashboard:summary');
  }

  /**
   * Invalidate dashboard cache
   */
  async invalidateDashboardData(): Promise<void> {
    await this.del('dashboard:summary');
  }

  /**
   * Cache service list (1 hour TTL)
   */
  async cacheServiceList(services: CachedService[]): Promise<void> {
    await this.set('services:list:all', services, this.DEFAULT_TTL);
  }

  /**
   * Get cached service list
   */
  async getServiceList(): Promise<CachedService[] | null> {
    return this.get<CachedService[]>('services:list:all');
  }

  /**
   * Invalidate all service list caches
   */
  async invalidateServiceList(): Promise<void> {
    await this.delPattern('services:list:*');
  }

  /**
   * Cache customer list by query key (10 minutes TTL)
   */
  async cacheCustomerList(queryKey: string, customers: any[]): Promise<void> {
    await this.set(`customers:list:${queryKey}`, customers, 600);
  }

  /**
   * Get cached customer list
   */
  async getCustomerList(queryKey: string): Promise<any[] | null> {
    return this.get<any[]>(`customers:list:${queryKey}`);
  }

  /**
   * Invalidate customer list caches
   */
  async invalidateCustomerList(): Promise<void> {
    await this.delPattern('customers:list:*');
  }

  /**
   * Cache analytics data (15 minutes TTL)
   */
  async cacheAnalytics(type: string, dateRange: string, data: any): Promise<void> {
    await this.set(`analytics:${type}:${dateRange}`, data, 900);
  }

  /**
   * Get cached analytics data
   */
  async getAnalytics(type: string, dateRange: string): Promise<any | null> {
    return this.get(`analytics:${type}:${dateRange}`);
  }

  /**
   * Invalidate analytics caches
   */
  async invalidateAnalytics(): Promise<void> {
    await this.delPattern('analytics:*');
  }

  /**
   * Cache appointment slots (5 minutes TTL)
   */
  async cacheAppointmentSlots(
    beauticianId: string,
    date: string,
    slots: any[],
  ): Promise<void> {
    await this.set(`appointments:slots:${beauticianId}:${date}`, slots, 300);
  }

  /**
   * Get cached appointment slots
   */
  async getAppointmentSlots(
    beauticianId: string,
    date: string,
  ): Promise<any[] | null> {
    return this.get<any[]>(`appointments:slots:${beauticianId}:${date}`);
  }

  /**
   * Invalidate appointment slot caches for a beautician
   */
  async invalidateAppointmentSlots(beauticianId?: string): Promise<void> {
    if (beauticianId) {
      await this.delPattern(`appointments:slots:${beauticianId}:*`);
    } else {
      await this.delPattern('appointments:slots:*');
    }
  }

  /**
   * Cache user session data (24 hours TTL)
   */
  async cacheUserSession(userId: string, sessionData: any): Promise<void> {
    await this.set(`session:user:${userId}`, sessionData, 86400);
  }

  /**
   * Get cached user session
   */
  async getUserSession(userId: string): Promise<any | null> {
    return this.get(`session:user:${userId}`);
  }

  /**
   * Invalidate user session
   */
  async invalidateUserSession(userId: string): Promise<void> {
    await this.del(`session:user:${userId}`);
  }

  /**
   * Atomic increment counter (for rate limiting, counters)
   */
  async increment(key: string, ttl?: number): Promise<number> {
    try {
      const result = await this.redis.incr(key);
      if (result === 1 && ttl) {
        await this.redis.expire(key, ttl);
      }
      return result;
    } catch (error) {
      this.logger.error(`Cache increment error for key "${key}": ${error.message}`);
      return 0;
    }
  }

  /**
   * Execute pipeline for batch operations
   */
  async pipeline(operations: (pipeline: Redis) => void): Promise<any[]> {
    const pipeline = this.redis.pipeline();
    operations(pipeline);
    return pipeline.exec();
  }

  /**
   * Flush all cache (use with extreme caution)
   */
  async flushAll(): Promise<void> {
    this.logger.warn('Flushing all cache data');
    await this.redis.flushdb();
  }

  /**
   * Get cache statistics
     */
  async getStats(): Promise<{
    connected: boolean;
    keysCount: number;
    memoryUsage: string;
  }> {
    try {
      const info = await this.redis.info('memory');
      const dbsize = await this.redis.dbsize();

      const usedMemory = info.match(/used_memory_human:(.+)/)?.[1]?.trim() || 'unknown';

      return {
        connected: this.redis.status === 'ready',
        keysCount: dbsize,
        memoryUsage: usedMemory,
      };
    } catch (error) {
      this.logger.error(`Cache stats error: ${error.message}`);
      return { connected: false, keysCount: 0, memoryUsage: 'unknown' };
    }
  }
}
