import appConfig from './app.config';
import databaseConfig from './database.config';
import jwtConfig from './jwt.config';
import redisConfig from './redis.config';
import aiConfig from './ai.config';

export { appConfig, databaseConfig, jwtConfig, redisConfig, aiConfig };

export const configLoaders = [
  appConfig,
  databaseConfig,
  jwtConfig,
  redisConfig,
  aiConfig,
];

export { default as AppConfig } from './app.config';
export { default as DatabaseConfig } from './database.config';
export { default as JwtConfig } from './jwt.config';
export { default as RedisConfig } from './redis.config';
export { default as AiConfig } from './ai.config';
