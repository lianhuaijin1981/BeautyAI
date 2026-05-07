import { registerAs } from '@nestjs/config';

export default registerAs('jwt', () => ({
  // Access token
  secret: process.env.JWT_SECRET || 'beautyai-default-secret-change-in-production',
  expiresIn: process.env.JWT_EXPIRES_IN || '1h',

  // Refresh token
  refreshSecret:
    process.env.JWT_REFRESH_SECRET ||
    'beautyai-refresh-secret-change-in-production',
  refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',

  // Issuer & Audience
  issuer: process.env.JWT_ISSUER || 'beautyai-api',
  audience: process.env.JWT_AUDIENCE || 'beautyai-client',
}));
