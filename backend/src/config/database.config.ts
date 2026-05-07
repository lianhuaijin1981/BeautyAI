import { registerAs } from '@nestjs/config';

export default registerAs('database', () => ({
  // Primary PostgreSQL connection
  url: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/beautyai',

  // Connection pool settings
  poolSize: parseInt(process.env.DB_POOL_SIZE, 10) || 10,
  poolTimeout: parseInt(process.env.DB_POOL_TIMEOUT, 10) || 30000,

  // SSL (for production)
  ssl:
    process.env.DB_SSL === 'true'
      ? {
          rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false',
        }
      : false,

  // Logging
  logQueries: process.env.DB_LOG_QUERIES === 'true',
  logErrors: process.env.DB_LOG_ERRORS !== 'false',
}));
