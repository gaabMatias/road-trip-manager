import { SetMetadata } from '@nestjs/common';
import { MetricType } from '../schemas/benchmark-metric.schema';

export interface PerformanceOptions {
  /**
   * Custom metric name (defaults to ClassName.methodName)
   */
  name?: string;
  
  /**
   * Metric type for categorization
   */
  type?: MetricType;
  
  /**
   * Custom description for the metric
   */
  description?: string;
  
  /**
   * Additional metadata to include
   */
  metadata?: Record<string, any>;
  
  /**
   * Whether to log performance metrics
   */
  logPerformance?: boolean;
  
  /**
   * Thresholds for performance warnings (in milliseconds)
   */
  thresholds?: {
    warning?: number;
    error?: number;
  };
}

export const PERFORMANCE_METADATA_KEY = 'performance:options';

/**
 * Decorator to automatically benchmark method performance
 * 
 * @example
 * ```typescript
 * @Performance({ 
 *   name: 'user_creation',
 *   description: 'User creation process',
 *   thresholds: { warning: 1000, error: 5000 }
 * })
 * async createUser(userData: CreateUserDto): Promise<User> {
 *   // Method implementation
 * }
 * ```
 */
export const Performance = (options: PerformanceOptions = {}) => 
  SetMetadata(PERFORMANCE_METADATA_KEY, {
    type: MetricType.CUSTOM,
    logPerformance: true,
    thresholds: {
      warning: 1000,
      error: 5000,
    },
    ...options,
  });

/**
 * Decorator for HTTP request performance tracking
 */
export const TrackHttpRequest = (options: Omit<PerformanceOptions, 'type'> = {}) =>
  SetMetadata(PERFORMANCE_METADATA_KEY, {
    type: MetricType.HTTP_REQUEST,
    logPerformance: true,
    thresholds: {
      warning: 500,
      error: 2000,
    },
    ...options,
  });

/**
 * Decorator for database operation performance tracking
 */
export const TrackDatabaseQuery = (options: Omit<PerformanceOptions, 'type'> = {}) =>
  SetMetadata(PERFORMANCE_METADATA_KEY, {
    type: MetricType.DATABASE_QUERY,
    logPerformance: true,
    thresholds: {
      warning: 100,
      error: 1000,
    },
    ...options,
  });

/**
 * Decorator for external API call performance tracking
 */
export const TrackExternalApi = (options: Omit<PerformanceOptions, 'type'> = {}) =>
  SetMetadata(PERFORMANCE_METADATA_KEY, {
    type: MetricType.EXTERNAL_API,
    logPerformance: true,
    thresholds: {
      warning: 2000,
      error: 10000,
    },
    ...options,
  });

/**
 * Decorator for cache operation performance tracking
 */
export const TrackCacheOperation = (options: Omit<PerformanceOptions, 'type'> = {}) =>
  SetMetadata(PERFORMANCE_METADATA_KEY, {
    type: MetricType.CACHE_OPERATION,
    logPerformance: true,
    thresholds: {
      warning: 50,
      error: 200,
    },
    ...options,
  });

/**
 * Decorator for memory-intensive operations
 */
export const TrackMemoryUsage = (options: Omit<PerformanceOptions, 'type'> = {}) =>
  SetMetadata(PERFORMANCE_METADATA_KEY, {
    type: MetricType.MEMORY_USAGE,
    logPerformance: true,
    thresholds: {
      warning: 10 * 1024 * 1024, // 10MB
      error: 100 * 1024 * 1024,  // 100MB
    },
    ...options,
  });
