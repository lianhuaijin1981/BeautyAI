import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service';
import { CacheService } from '../cache/cache.service';

@ApiTags('健康检查')
@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cacheService: CacheService,
  ) {}

  @Get()
  @ApiOperation({ summary: '健康检查' })
  async check() {
    const checks: Record<string, { status: string; responseTime?: number; error?: string }> = {};
    let overallStatus = 'ok';

    // Check database
    const dbStart = Date.now();
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      checks.database = { status: 'ok', responseTime: Date.now() - dbStart };
    } catch (error) {
      checks.database = { status: 'error', error: error.message };
      overallStatus = 'error';
    }

    // Check Redis
    const redisStart = Date.now();
    try {
      const stats = await this.cacheService.getStats();
      checks.redis = {
        status: stats.connected ? 'ok' : 'error',
        responseTime: Date.now() - redisStart,
      };
      if (!stats.connected) overallStatus = 'error';
    } catch (error) {
      checks.redis = { status: 'error', error: error.message };
      overallStatus = 'error';
    }

    return {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      checks,
    };
  }

  @Get('ready')
  @ApiOperation({ summary: '就绪检查' })
  async ready() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: 'ready' };
    } catch {
      return { status: 'not ready' };
    }
  }

  @Get('live')
  @ApiOperation({ summary: '存活检查' })
  live() {
    return { status: 'alive' };
  }
}
