import { Injectable, Logger } from '@nestjs/common';
import * as promClient from 'prom-client';

@Injectable()
export class MetricsService {
  private readonly logger = new Logger(MetricsService.name);
  private readonly register: promClient.Registry;

  // HTTP Request Metrics
  private readonly httpRequestDuration: promClient.Histogram<string>;
  private readonly httpRequestTotal: promClient.Counter<string>;
  private readonly httpRequestErrors: promClient.Counter<string>;

  // Database Metrics
  private readonly dbQueryDuration: promClient.Histogram<string>;
  private readonly dbQueryTotal: promClient.Counter<string>;
  private readonly dbQueryErrors: promClient.Counter<string>;

  // Cache Metrics
  private readonly cacheOperationDuration: promClient.Histogram<string>;
  private readonly cacheHits: promClient.Counter<string>;
  private readonly cacheMisses: promClient.Counter<string>;

  // Memory Metrics
  private readonly memoryUsage: promClient.Gauge<string>;
  private readonly memoryUsagePercentage: promClient.Gauge<string>;

  // CPU Metrics
  private readonly cpuUsage: promClient.Gauge<string>;
  private readonly cpuUsagePercentage: promClient.Gauge<string>;

  // GC Metrics
  private readonly gcDuration: promClient.Histogram<string>;
  private readonly gcTotal: promClient.Counter<string>;

  // Custom Metrics
  private readonly customCounters: Map<string, promClient.Counter<string>> = new Map();
  private readonly customHistograms: Map<string, promClient.Histogram<string>> = new Map();
  private readonly customGauges: Map<string, promClient.Gauge<string>> = new Map();

  constructor() {
    // Create a new registry
    this.register = new promClient.Registry();

    // Initialize HTTP metrics
    this.httpRequestDuration = new promClient.Histogram({
      name: 'http_request_duration_seconds',
      help: 'Duration of HTTP requests in seconds',
      labelNames: ['method', 'route', 'status_code'],
      buckets: [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
      registers: [this.register],
    });

    this.httpRequestTotal = new promClient.Counter({
      name: 'http_requests_total',
      help: 'Total number of HTTP requests',
      labelNames: ['method', 'route', 'status_code'],
      registers: [this.register],
    });

    this.httpRequestErrors = new promClient.Counter({
      name: 'http_request_errors_total',
      help: 'Total number of HTTP request errors',
      labelNames: ['method', 'route', 'error_type'],
      registers: [this.register],
    });

    // Initialize Database metrics
    this.dbQueryDuration = new promClient.Histogram({
      name: 'database_query_duration_seconds',
      help: 'Duration of database queries in seconds',
      labelNames: ['operation', 'collection'],
      buckets: [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
      registers: [this.register],
    });

    this.dbQueryTotal = new promClient.Counter({
      name: 'database_queries_total',
      help: 'Total number of database queries',
      labelNames: ['operation', 'collection', 'status'],
      registers: [this.register],
    });

    this.dbQueryErrors = new promClient.Counter({
      name: 'database_query_errors_total',
      help: 'Total number of database query errors',
      labelNames: ['operation', 'collection', 'error_type'],
      registers: [this.register],
    });

    // Initialize Cache metrics
    this.cacheOperationDuration = new promClient.Histogram({
      name: 'cache_operation_duration_seconds',
      help: 'Duration of cache operations in seconds',
      labelNames: ['operation', 'cache_type'],
      buckets: [0.0001, 0.0005, 0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1],
      registers: [this.register],
    });

    this.cacheHits = new promClient.Counter({
      name: 'cache_hits_total',
      help: 'Total number of cache hits',
      labelNames: ['cache_type', 'key_pattern'],
      registers: [this.register],
    });

    this.cacheMisses = new promClient.Counter({
      name: 'cache_misses_total',
      help: 'Total number of cache misses',
      labelNames: ['cache_type', 'key_pattern'],
      registers: [this.register],
    });

    // Initialize Memory metrics
    this.memoryUsage = new promClient.Gauge({
      name: 'nodejs_memory_usage_bytes',
      help: 'Node.js memory usage in bytes',
      labelNames: ['type'],
      registers: [this.register],
    });

    this.memoryUsagePercentage = new promClient.Gauge({
      name: 'nodejs_memory_usage_percentage',
      help: 'Node.js memory usage percentage',
      registers: [this.register],
    });

    // Initialize CPU metrics
    this.cpuUsage = new promClient.Gauge({
      name: 'nodejs_cpu_usage_seconds',
      help: 'Node.js CPU usage in seconds',
      labelNames: ['type'],
      registers: [this.register],
    });

    this.cpuUsagePercentage = new promClient.Gauge({
      name: 'nodejs_cpu_usage_percentage',
      help: 'Node.js CPU usage percentage',
      registers: [this.register],
    });

    // Initialize GC metrics
    this.gcDuration = new promClient.Histogram({
      name: 'nodejs_gc_duration_seconds',
      help: 'Node.js garbage collection duration in seconds',
      labelNames: ['kind'],
      buckets: [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
      registers: [this.register],
    });

    this.gcTotal = new promClient.Counter({
      name: 'nodejs_gc_total',
      help: 'Total number of garbage collections',
      labelNames: ['kind'],
      registers: [this.register],
    });

    // Set default metrics
    this.register.setDefaultLabels({
      app: 'road-trip-manager',
      version: process.env.npm_package_version || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
    });

    // Collect default metrics only if not already collected
    try {
      promClient.collectDefaultMetrics({ register: this.register });
    } catch (error: any) {
      // Metrics already registered, ignore error
      if (!error.message?.includes('has already been registered')) {
        throw error;
      }
    }
  }

  /**
   * Get the Prometheus registry
   */
  getRegister(): promClient.Registry {
    return this.register;
  }

  /**
   * Get metrics in Prometheus format
   */
  async getMetrics(): Promise<string> {
    return this.register.metrics();
  }

  /**
   * Update HTTP request metrics
   */
  updateHttpRequest(
    method: string,
    route: string,
    statusCode: number,
    duration: number,
    labels: Record<string, string> = {},
  ): void {
    const statusCodeStr = statusCode.toString();
    
    this.httpRequestDuration
      .labels({ method, route, status_code: statusCodeStr, ...labels })
      .observe(duration / 1000); // Convert to seconds

    this.httpRequestTotal
      .labels({ method, route, status_code: statusCodeStr, ...labels })
      .inc();

    if (statusCode >= 400) {
      this.httpRequestErrors
        .labels({ method, route, error_type: 'http_error', ...labels })
        .inc();
    }
  }

  /**
   * Update database query metrics
   */
  updateDatabaseQuery(
    operation: string,
    collection: string,
    duration: number,
    success: boolean,
    labels: Record<string, string> = {},
  ): void {
    this.dbQueryDuration
      .labels({ operation, collection, ...labels })
      .observe(duration / 1000); // Convert to seconds

    this.dbQueryTotal
      .labels({ operation, collection, status: success ? 'success' : 'error', ...labels })
      .inc();

    if (!success) {
      this.dbQueryErrors
        .labels({ operation, collection, error_type: 'query_error', ...labels })
        .inc();
    }
  }

  /**
   * Update cache operation metrics
   */
  updateCacheOperation(
    operation: string,
    cacheType: string,
    duration: number,
    hit: boolean,
    labels: Record<string, string> = {},
  ): void {
    this.cacheOperationDuration
      .labels({ operation, cache_type: cacheType, ...labels })
      .observe(duration / 1000); // Convert to seconds

    if (hit) {
      this.cacheHits
        .labels({ cache_type: cacheType, key_pattern: 'default', ...labels })
        .inc();
    } else {
      this.cacheMisses
        .labels({ cache_type: cacheType, key_pattern: 'default', ...labels })
        .inc();
    }
  }

  /**
   * Update memory usage metrics
   */
  updateMemoryUsage(memoryUsage: NodeJS.MemoryUsage, percentage: number): void {
    this.memoryUsage.labels({ type: 'rss' }).set(memoryUsage.rss);
    this.memoryUsage.labels({ type: 'heapTotal' }).set(memoryUsage.heapTotal);
    this.memoryUsage.labels({ type: 'heapUsed' }).set(memoryUsage.heapUsed);
    this.memoryUsage.labels({ type: 'external' }).set(memoryUsage.external);
    this.memoryUsage.labels({ type: 'arrayBuffers' }).set(memoryUsage.arrayBuffers);
    
    this.memoryUsagePercentage.set(percentage);
  }

  /**
   * Update CPU usage metrics
   */
  updateCpuUsage(cpuUsage: NodeJS.CpuUsage, percentage: number): void {
    this.cpuUsage.labels({ type: 'user' }).set(cpuUsage.user / 1000000); // Convert to seconds
    this.cpuUsage.labels({ type: 'system' }).set(cpuUsage.system / 1000000); // Convert to seconds
    
    this.cpuUsagePercentage.set(percentage);
  }

  /**
   * Update GC metrics
   */
  updateGcMetrics(gcMetrics: any): void {
    if (gcMetrics.kind) {
      this.gcDuration
        .labels({ kind: gcMetrics.kind })
        .observe(gcMetrics.duration / 1000); // Convert to seconds

      this.gcTotal
        .labels({ kind: gcMetrics.kind })
        .inc();
    }
  }

  /**
   * Create or get a custom counter
   */
  getCustomCounter(name: string, help: string, labelNames: string[] = []): promClient.Counter<string> {
    if (!this.customCounters.has(name)) {
      const counter = new promClient.Counter({
        name,
        help,
        labelNames,
        registers: [this.register],
      });
      this.customCounters.set(name, counter);
    }
    return this.customCounters.get(name)!;
  }

  /**
   * Create or get a custom histogram
   */
  getCustomHistogram(name: string, help: string, labelNames: string[] = [], buckets?: number[]): promClient.Histogram<string> {
    if (!this.customHistograms.has(name)) {
      const histogram = new promClient.Histogram({
        name,
        help,
        labelNames,
        buckets: buckets || [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
        registers: [this.register],
      });
      this.customHistograms.set(name, histogram);
    }
    return this.customHistograms.get(name)!;
  }

  /**
   * Create or get a custom gauge
   */
  getCustomGauge(name: string, help: string, labelNames: string[] = []): promClient.Gauge<string> {
    if (!this.customGauges.has(name)) {
      const gauge = new promClient.Gauge({
        name,
        help,
        labelNames,
        registers: [this.register],
      });
      this.customGauges.set(name, gauge);
    }
    return this.customGauges.get(name)!;
  }

  /**
   * Update a custom counter
   */
  updateCounter(name: string, labels: Record<string, string> = {}, value: number = 1): void {
    const counter = this.getCustomCounter(name, `Custom counter: ${name}`);
    counter.labels(labels).inc(value);
  }

  /**
   * Update a custom histogram
   */
  updateHistogram(name: string, value: number, labels: Record<string, string> = {}): void {
    const histogram = this.getCustomHistogram(name, `Custom histogram: ${name}`);
    histogram.labels(labels).observe(value);
  }

  /**
   * Update a custom gauge
   */
  updateGauge(name: string, value: number, labels: Record<string, string> = {}): void {
    const gauge = this.getCustomGauge(name, `Custom gauge: ${name}`);
    gauge.labels(labels).set(value);
  }

  /**
   * Reset all metrics
   */
  reset(): void {
    this.register.clear();
  }
}
