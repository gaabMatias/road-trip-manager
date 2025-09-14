import * as Joi from 'joi';

export const validationSchema = Joi.object({
  // Server configuration
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  PORT: Joi.number().default(3000),
  HOST: Joi.string().default('localhost'),

  // Database configuration
  MONGODB_URL: Joi.string().required(),
  MONGODB_DATABASE: Joi.string().default('roadtrip_manager'),

  // JWT configuration
  JWT_SECRET: Joi.string().required(),
  JWT_EXPIRES_IN: Joi.string().default('24h'),
  JWT_REFRESH_SECRET: Joi.string().required(),
  JWT_REFRESH_EXPIRES_IN: Joi.string().default('7d'),

  // CORS configuration
  CORS_ORIGIN: Joi.string().default('*'),

  // Logging configuration
  LOG_LEVEL: Joi.string()
    .valid('error', 'warn', 'info', 'debug', 'verbose')
    .default('info'),

  // External services
  EMAIL_SERVICE_URL: Joi.string().allow('').optional().default(''),
  EMAIL_SERVICE_API_KEY: Joi.string().allow('').optional().default(''),
  
  // File upload
  MAX_FILE_SIZE: Joi.number().default(5242880), // 5MB
  UPLOAD_PATH: Joi.string().default('./uploads'),

  // Rate limiting
  RATE_LIMIT_TTL: Joi.number().default(60), // 1 minute
  RATE_LIMIT_LIMIT: Joi.number().default(100), // 100 requests per minute

  // Benchmark configuration
  BENCHMARK_ENABLED: Joi.boolean().default(true),
  BENCHMARK_SNAPSHOT_INTERVAL: Joi.number().default(60000), // 1 minute
  BENCHMARK_METRICS_RETENTION_DAYS: Joi.number().default(30),
  BENCHMARK_PROMETHEUS_ENABLED: Joi.boolean().default(true),
  BENCHMARK_PROMETHEUS_PORT: Joi.number().default(9090),

  // Translation configuration
  TRANSLATION_ENABLED: Joi.boolean().default(true),
  TRANSLATION_DEFAULT_LANGUAGE: Joi.string().default('en'),
  TRANSLATION_FALLBACK_LANGUAGE: Joi.string().default('en'),
  TRANSLATION_AUTO_DETECT: Joi.boolean().default(true),
  TRANSLATION_CACHE_ENABLED: Joi.boolean().default(true),
  TRANSLATION_CACHE_TTL: Joi.number().default(3600), // 1 hour
});
