import { registerAs } from '@nestjs/config';

export default registerAs('ai', () => ({
  // AI Provider settings
  provider: process.env.AI_PROVIDER || 'openai',
  apiKey: process.env.AI_API_KEY || '',
  apiEndpoint: process.env.AI_API_ENDPOINT || '',
  model: process.env.AI_MODEL || 'gpt-4',

  // Request settings
  maxTokens: parseInt(process.env.AI_MAX_TOKENS, 10) || 2000,
  temperature: parseFloat(process.env.AI_TEMPERATURE) || 0.7,
  timeout: parseInt(process.env.AI_TIMEOUT, 10) || 30000,

  // Rate limiting for AI API
  maxRequestsPerMinute: parseInt(process.env.AI_MAX_RPM, 10) || 10,
}));
