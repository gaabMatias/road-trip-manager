import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as os from 'os';
import * as process from 'process';

import { BenchmarkMetric, BenchmarkMetricDocument, MetricType, MetricStatus } from '../schemas/benchmark-metric.schema';
import { PerformanceSnapshot, PerformanceSnapshotDocument } from '../schemas/performance-snapshot.schema';
import { MetricsService } from './metrics.service';
import { PerformanceService } from './performance.service';

export interface BenchmarkOptions {
  name: string;
  type: MetricType;
  description?: string;
  metadata?: Record<string, any>;
  tags?: Record<string, string>;
  userId?: string;
  sessionId?: string;
  requestId?: string;
  endpoint?: string;
  method?: string;
  statusCode?: number;
}

export interface BenchmarkResult {
  success: boolean;
  duration: number;
  error?: Error;
  metadata?: Record<string, any>;
}

@Injectable()
export class BenchmarkService {
  private readonly logger = new Logger(BenchmarkService.name);
  private readonly startTime = Date.now();

  constructor(
    @InjectModel(BenchmarkMetric.name)
    private readonly benchmarkMetricModel: Model<BenchmarkMetricDocument>,
    @InjectModel(PerformanceSnapshot.name)
    private readonly performanceSnapshotModel: Model<PerformanceSnapshotDocument>,
    private readonly metricsService: MetricsService,
    private readonly performanceService: PerformanceService,
  ) {}

  /**
   * Benchmark a function execution
   */
  async benchmark<T>(
    options: BenchmarkOptions,
    fn: () => Promise<T> | T,
  ): Promise<{ result: T; benchmark: BenchmarkResult }> {
    const startTime = process.hrtime.bigint();
    let result: T;
    let error: Error | undefined;
    let success = true;

    try {
      result = await fn();
    } catch (err) {
      error = err as Error;
      success = false;
      throw err;
    } finally {
      const endTime = process.hrtime.bigint();
      const duration = Number(endTime - startTime) / 1_000_000; // Convert to milliseconds

      const benchmark: BenchmarkResult = {
        success,
        duration,
        error,
      };

      // Record the metric asynchronously
      this.recordMetric({
        ...options,
        value: duration,
        unit: 'ms',
        status: success ? MetricStatus.SUCCESS : MetricStatus.ERROR,
        errorMessage: error?.message,
        stackTrace: error?.stack,
      }).catch((err) => {
        this.logger.error('Failed to record benchmark metric', err);
      });

      return { result: result!, benchmark };
    }
  }

  /**
   * Record a custom metric
   */
  async recordMetric(options: BenchmarkOptions & {
    value: number;
    unit: string;
    status?: MetricStatus;
    errorMessage?: string;
    stackTrace?: string;
  }): Promise<BenchmarkMetricDocument> {
    try {
      const metric = new this.benchmarkMetricModel({
        ...options,
        timestamp: new Date(),
        count: 1,
      });

      const savedMetric = await metric.save();

      // Update Prometheus metrics
      this.metricsService.updateCounter(options.name, options.tags || {});
      this.metricsService.updateHistogram(options.name, options.value, options.tags || {});

      return savedMetric;
    } catch (error) {
      this.logger.error('Failed to record metric', error);
      throw error;
    }
  }

  /**
   * Record HTTP request metrics
   */
  async recordHttpRequest(options: {
    method: string;
    endpoint: string;
    statusCode: number;
    duration: number;
    userId?: string;
    sessionId?: string;
    requestId?: string;
    metadata?: Record<string, any>;
  }): Promise<void> {
    await this.recordMetric({
      name: 'http_request',
      type: MetricType.HTTP_REQUEST,
      description: `HTTP ${options.method} ${options.endpoint}`,
      value: options.duration,
      unit: 'ms',
      status: options.statusCode >= 400 ? MetricStatus.ERROR : MetricStatus.SUCCESS,
      endpoint: options.endpoint,
      method: options.method,
      statusCode: options.statusCode,
      userId: options.userId,
      sessionId: options.sessionId,
      requestId: options.requestId,
      metadata: options.metadata,
      tags: {
        method: options.method,
        endpoint: options.endpoint,
        status_code: options.statusCode.toString(),
      },
    });
  }

  /**
   * Record database query metrics
   */
  async recordDatabaseQuery(options: {
    operation: string;
    collection: string;
    duration: number;
    success: boolean;
    metadata?: Record<string, any>;
  }): Promise<void> {
    await this.recordMetric({
      name: 'database_query',
      type: MetricType.DATABASE_QUERY,
      description: `Database ${options.operation} on ${options.collection}`,
      value: options.duration,
      unit: 'ms',
      status: options.success ? MetricStatus.SUCCESS : MetricStatus.ERROR,
      metadata: options.metadata,
      tags: {
        operation: options.operation,
        collection: options.collection,
      },
    });
  }

  /**
   * Record external API call metrics
   */
  async recordExternalApiCall(options: {
    service: string;
    endpoint: string;
    duration: number;
    success: boolean;
    statusCode?: number;
    metadata?: Record<string, any>;
  }): Promise<void> {
    await this.recordMetric({
      name: 'external_api_call',
      type: MetricType.EXTERNAL_API,
      description: `External API call to ${options.service}`,
      value: options.duration,
      unit: 'ms',
      status: options.success ? MetricStatus.SUCCESS : MetricStatus.ERROR,
      endpoint: options.endpoint,
      statusCode: options.statusCode,
      metadata: options.metadata,
      tags: {
        service: options.service,
        endpoint: options.endpoint,
      },
    });
  }

  /**
   * Record cache operation metrics
   */
  async recordCacheOperation(options: {
    operation: 'get' | 'set' | 'delete' | 'clear';
    key: string;
    duration: number;
    success: boolean;
    hit?: boolean;
    metadata?: Record<string, any>;
  }): Promise<void> {
    await this.recordMetric({
      name: 'cache_operation',
      type: MetricType.CACHE_OPERATION,
      description: `Cache ${options.operation} for key: ${options.key}`,
      value: options.duration,
      unit: 'ms',
      status: options.success ? MetricStatus.SUCCESS : MetricStatus.ERROR,
      metadata: {
        ...options.metadata,
        hit: options.hit,
      },
      tags: {
        operation: options.operation,
        key: options.key,
      },
    });
  }

  /**
   * Take a performance snapshot
   */
  async takePerformanceSnapshot(): Promise<PerformanceSnapshotDocument> {
    const memoryUsage = process.memoryUsage();
    const cpuUsage = process.cpuUsage();
    const uptime = process.uptime();

    // Calculate memory usage percentage
    const totalMemory = os.totalmem();
    const freeMemory = os.freemem();
    const memoryUsagePercentage = ((memoryUsage.heapUsed / totalMemory) * 100);

    // Calculate CPU usage percentage (simplified)
    const cpuUsagePercentage = this.calculateCpuUsagePercentage(cpuUsage);

    // Get event loop metrics
    const eventLoopMetrics = await this.performanceService.getEventLoopMetrics();

    // Get GC metrics
    const gcMetrics = this.performanceService.getGcMetrics();

    // Get system metrics
    const systemMetrics = {
      loadAverage: os.loadavg(),
      freeMemory,
      totalMemory,
      cpuCount: os.cpus().length,
    };

    // Get application metrics
    const applicationMetrics = await this.getApplicationMetrics();

    const snapshot = new this.performanceSnapshotModel({
      timestamp: new Date(),
      uptime,
      memoryUsage,
      memoryUsagePercentage,
      cpuUsage,
      cpuUsagePercentage,
      processMetrics: {
        pid: process.pid,
        ppid: process.ppid,
        uid: process.getuid ? process.getuid() : 0,
        gid: process.getgid ? process.getgid() : 0,
        cwd: process.cwd(),
        execPath: process.execPath,
        version: process.version,
        platform: process.platform,
        arch: process.arch,
      },
      eventLoopMetrics,
      gcMetrics,
      systemMetrics,
      applicationMetrics,
      environment: process.env.NODE_ENV || 'development',
      version: process.env.npm_package_version || '1.0.0',
      instanceId: process.env.INSTANCE_ID || 'default',
    });

    return await snapshot.save();
  }

  /**
   * Get performance statistics
   */
  async getPerformanceStats(timeRange: { from: Date; to: Date }): Promise<{
    metrics: any[];
    snapshots: any[];
    summary: {
      avgResponseTime: number;
      totalRequests: number;
      errorRate: number;
      memoryUsage: {
        avg: number;
        max: number;
        min: number;
      };
      cpuUsage: {
        avg: number;
        max: number;
        min: number;
      };
    };
  }> {
    const [metrics, snapshots] = await Promise.all([
      this.benchmarkMetricModel
        .find({
          timestamp: { $gte: timeRange.from, $lte: timeRange.to },
        })
        .sort({ timestamp: -1 })
        .limit(1000),
      this.performanceSnapshotModel
        .find({
          timestamp: { $gte: timeRange.from, $lte: timeRange.to },
        })
        .sort({ timestamp: -1 })
        .limit(100),
    ]);

    // Calculate summary statistics
    const httpMetrics = metrics.filter(m => m.type === MetricType.HTTP_REQUEST);
    const avgResponseTime = httpMetrics.length > 0 
      ? httpMetrics.reduce((sum, m) => sum + m.value, 0) / httpMetrics.length 
      : 0;

    const totalRequests = httpMetrics.length;
    const errorRate = httpMetrics.length > 0 
      ? (httpMetrics.filter(m => m.status === MetricStatus.ERROR).length / httpMetrics.length) * 100 
      : 0;

    const memoryUsage = {
      avg: snapshots.length > 0 ? snapshots.reduce((sum, s) => sum + s.memoryUsagePercentage, 0) / snapshots.length : 0,
      max: snapshots.length > 0 ? Math.max(...snapshots.map(s => s.memoryUsagePercentage)) : 0,
      min: snapshots.length > 0 ? Math.min(...snapshots.map(s => s.memoryUsagePercentage)) : 0,
    };

    const cpuUsage = {
      avg: snapshots.length > 0 ? snapshots.reduce((sum, s) => sum + s.cpuUsagePercentage, 0) / snapshots.length : 0,
      max: snapshots.length > 0 ? Math.max(...snapshots.map(s => s.cpuUsagePercentage)) : 0,
      min: snapshots.length > 0 ? Math.min(...snapshots.map(s => s.cpuUsagePercentage)) : 0,
    };

    return {
      metrics: metrics.map(m => m.toObject()),
      snapshots: snapshots.map(s => s.toObject()),
      summary: {
        avgResponseTime,
        totalRequests,
        errorRate,
        memoryUsage,
        cpuUsage,
      },
    };
  }

  private calculateCpuUsagePercentage(cpuUsage: NodeJS.CpuUsage): number {
    // This is a simplified calculation
    // In production, you might want to use a more sophisticated approach
    const totalUsage = cpuUsage.user + cpuUsage.system;
    return totalUsage / 1000000; // Convert to percentage
  }

  private async getApplicationMetrics(): Promise<any> {
    // This would be implemented based on your application's specific metrics
    // For now, returning placeholder values
    return {
      activeConnections: 0,
      totalRequests: 0,
      errorRate: 0,
      responseTime: {
        min: 0,
        max: 0,
        avg: 0,
        p50: 0,
        p95: 0,
        p99: 0,
      },
    };
  }
}
