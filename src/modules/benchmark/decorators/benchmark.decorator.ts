import { SetMetadata } from '@nestjs/common';
import { MetricType } from '../schemas/benchmark-metric.schema';

export { MetricType };

export interface BenchmarkOptions {
  name?: string;
  type?: MetricType;
  description?: string;
  enabled?: boolean;
  metadata?: Record<string, any>;
  tags?: Record<string, string>;
}

export const BENCHMARK_METADATA_KEY = 'benchmark';

/**
 * Decorator to mark methods for benchmarking
 */
export const Benchmark = (options: BenchmarkOptions = {}) => {
  return SetMetadata(BENCHMARK_METADATA_KEY, {
    enabled: true,
    ...options,
  });
};

/**
 * Decorator to disable benchmarking for a specific method
 */
export const DisableBenchmark = () => {
  return SetMetadata(BENCHMARK_METADATA_KEY, {
    enabled: false,
  });
};
