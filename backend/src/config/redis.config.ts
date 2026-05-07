import { registerAs } from '@nestjs/config';

export default registerAs('redis', () => ({
  // Connection
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT, 10) || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  db: parseInt(process.env.REDIS_DB, 10) || 0,

  // Key prefix for namespacing
  keyPrefix: process.env.REDIS_KEY_PREFIX || 'beautyai:',

  // Connection options
  connectTimeout: parseInt(process.env.REDIS_CONNECT_TIMEOUT, 10) || 10000,
  commandTimeout: parseInt(process.env.REDIS_COMMAND_TIMEOUT, 10) || 5000,
  maxRetriesPerRequest: parseInt(process.env.REDIS_MAX_RETRIES, 10) || 3,

  // Cache TTL defaults (seconds)
  defaultTTL: parseInt(process.env.REDIS_DEFAULT_TTL, 10) || 3600,
  dashboardTTL: parseInt(process.env.REDIS_DASHBOARD_TTL, 10) || 300,
  sessionTTL: parseInt(process.env.REDIS_SESSION_TTL, 10) || 86400,
}));
