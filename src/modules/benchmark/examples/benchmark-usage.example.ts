import { Injectable, Logger } from '@nestjs/common';
import { BenchmarkService } from '../services/benchmark.service';
import { Benchmark, MetricType } from '../decorators/benchmark.decorator';

/**
 * Example service showing how to use the benchmark system
 */
@Injectable()
export class BenchmarkUsageExample {
  private readonly logger = new Logger(BenchmarkUsageExample.name);

  constructor(private readonly benchmarkService: BenchmarkService) {}

  /**
   * Example of benchmarking a database operation
   */
  async findUserById(id: string): Promise<any> {
    return this.benchmarkService.benchmark(
      {
        name: 'find_user_by_id',
        type: MetricType.DATABASE_QUERY,
        description: 'Find user by ID from database',
        metadata: { userId: id },
        tags: { operation: 'find', collection: 'users' },
      },
      async () => {
        // Simulate database query
        await new Promise(resolve => setTimeout(resolve, Math.random() * 100));
        return { id, name: 'John Doe', email: 'john@example.com' };
      },
    );
  }

  /**
   * Example of benchmarking an external API call
   */
  async callExternalApi(endpoint: string): Promise<any> {
    return this.benchmarkService.benchmark(
      {
        name: 'external_api_call',
        type: MetricType.EXTERNAL_API,
        description: `Call external API: ${endpoint}`,
        metadata: { endpoint },
        tags: { service: 'external', endpoint },
      },
      async () => {
        // Simulate external API call
        await new Promise(resolve => setTimeout(resolve, Math.random() * 200));
        return { data: 'External API response' };
      },
    );
  }

  /**
   * Example of benchmarking a cache operation
   */
  async getCachedData(key: string): Promise<any> {
    return this.benchmarkService.benchmark(
      {
        name: 'cache_get',
        type: MetricType.CACHE_OPERATION,
        description: `Get data from cache: ${key}`,
        metadata: { key },
        tags: { operation: 'get', cache_type: 'redis' },
      },
      async () => {
        // Simulate cache operation
        await new Promise(resolve => setTimeout(resolve, Math.random() * 10));
        return { key, value: 'Cached data' };
      },
    );
  }

  /**
   * Example of using the @Benchmark decorator
   */
  @Benchmark({
    name: 'process_payment',
    type: MetricType.CUSTOM,
    description: 'Process payment transaction',
    metadata: { service: 'payment' },
    tags: { operation: 'payment', type: 'transaction' },
  })
  async processPayment(amount: number, currency: string): Promise<any> {
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, Math.random() * 500));
    return { 
      transactionId: `txn_${Date.now()}`,
      amount,
      currency,
      status: 'completed',
    };
  }

  /**
   * Example of benchmarking with error handling
   */
  async riskyOperation(shouldFail: boolean = false): Promise<any> {
    return this.benchmarkService.benchmark(
      {
        name: 'risky_operation',
        type: MetricType.CUSTOM,
        description: 'Operation that might fail',
        metadata: { shouldFail },
        tags: { operation: 'risky' },
      },
      async () => {
        if (shouldFail) {
          throw new Error('Operation failed as requested');
        }
        
        // Simulate some work
        await new Promise(resolve => setTimeout(resolve, Math.random() * 100));
        return { result: 'Operation completed successfully' };
      },
    );
  }

  /**
   * Example of recording custom metrics
   */
  async recordCustomMetrics(): Promise<void> {
    // Record a counter metric
    await this.benchmarkService.recordMetric({
      name: 'custom_counter',
      type: MetricType.CUSTOM,
      description: 'Custom counter metric',
      value: 1,
      unit: 'count',
      metadata: { source: 'example' },
      tags: { type: 'counter' },
    });

    // Record a gauge metric
    await this.benchmarkService.recordMetric({
      name: 'custom_gauge',
      type: MetricType.CUSTOM,
      description: 'Custom gauge metric',
      value: Math.random() * 100,
      unit: 'percentage',
      metadata: { source: 'example' },
      tags: { type: 'gauge' },
    });

    // Record a histogram metric
    await this.benchmarkService.recordMetric({
      name: 'custom_histogram',
      type: MetricType.CUSTOM,
      description: 'Custom histogram metric',
      value: Math.random() * 1000,
      unit: 'ms',
      metadata: { source: 'example' },
      tags: { type: 'histogram' },
    });
  }

  /**
   * Example of taking a performance snapshot
   */
  async takePerformanceSnapshot(): Promise<any> {
    const snapshot = await this.benchmarkService.takePerformanceSnapshot();
    this.logger.log('Performance snapshot taken', { snapshotId: snapshot.id });
    return snapshot;
  }

  /**
   * Example of getting performance statistics
   */
  async getPerformanceStats(): Promise<any> {
    const timeRange = {
      from: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
      to: new Date(),
    };

    return this.benchmarkService.getPerformanceStats(timeRange);
  }
}
