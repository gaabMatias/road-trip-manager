import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { BenchmarkService } from '../services/benchmark.service';
import { PerformanceService } from '../services/performance.service';
import { BenchmarkRequest } from '../interfaces/request.interface';
import { MetricType, MetricStatus } from '../schemas/benchmark-metric.schema';

@Injectable()
export class PerformanceBenchmarkMiddleware implements NestMiddleware {
  private readonly logger = new Logger(PerformanceBenchmarkMiddleware.name);

  constructor(
    private readonly benchmarkService: BenchmarkService,
    private readonly performanceService: PerformanceService,
  ) {}

  use(req: BenchmarkRequest, res: Response, next: NextFunction): void {
    const startTime = process.hrtime.bigint();
    const requestId = this.generateRequestId();
    const userId = this.extractUserId(req);
    const sessionId = this.extractSessionId(req);
    
    // Capture initial memory usage
    const initialMemoryUsage = process.memoryUsage();
    const initialCpuUsage = process.cpuUsage();

    // Add request metadata
    req.requestId = requestId;
    req.userId = userId;
    req.sessionId = sessionId;
    req.startTime = startTime;

    // Override res.end to capture comprehensive response metrics
    const originalEnd = res.end;
    res.end = (chunk?: any, encoding?: any, cb?: any) => {
      const endTime = process.hrtime.bigint();
      const duration = Number(endTime - startTime) / 1_000_000; // Convert to milliseconds
      
      // Capture final memory and CPU usage
      const finalMemoryUsage = process.memoryUsage();
      const finalCpuUsage = process.cpuUsage();
      
      // Calculate memory consumption during request
      const memoryConsumed = finalMemoryUsage.heapUsed - initialMemoryUsage.heapUsed;
      const cpuTimeUsed = finalCpuUsage.user - initialCpuUsage.user + (finalCpuUsage.system - initialCpuUsage.system);

      // Record comprehensive metrics asynchronously
      this.recordComprehensiveMetrics(
        req,
        res,
        duration,
        memoryConsumed,
        cpuTimeUsed,
        finalMemoryUsage,
        requestId,
        userId,
        sessionId,
      ).catch((error) => {
        this.logger.error('Failed to record comprehensive metrics', error);
      });

      // Call original end method
      return originalEnd.call(res, chunk, encoding, cb);
    };

    next();
  }

  private async recordComprehensiveMetrics(
    req: BenchmarkRequest,
    res: Response,
    duration: number,
    memoryConsumed: number,
    cpuTimeUsed: number,
    finalMemoryUsage: NodeJS.MemoryUsage,
    requestId: string,
    userId?: string,
    sessionId?: string,
  ): Promise<void> {
    try {
      const endpoint = req.route?.path || req.path;
      const method = req.method;
      const statusCode = res.statusCode;
      
      // Determine metric status based on response
      const status = this.determineMetricStatus(statusCode);

      // Record HTTP request metrics
      await this.benchmarkService.recordHttpRequest({
        method,
        endpoint,
        statusCode,
        duration,
        userId,
        sessionId,
        requestId,
        metadata: {
          userAgent: req.get('User-Agent'),
          ip: req.ip,
          referer: req.get('Referer'),
          contentLength: res.get('Content-Length'),
          contentType: res.get('Content-Type'),
          memoryConsumed,
          cpuTimeUsed,
          finalMemoryUsage,
        },
      });

      // Record memory usage metrics
      await this.benchmarkService.recordMetric({
        name: `${method}_${endpoint}_memory`,
        type: MetricType.MEMORY_USAGE,
        value: memoryConsumed,
        unit: 'bytes',
        status,
        userId,
        sessionId,
        requestId,
        metadata: {
          endpoint,
          method,
          statusCode,
          heapUsed: finalMemoryUsage.heapUsed,
          heapTotal: finalMemoryUsage.heapTotal,
          rss: finalMemoryUsage.rss,
          external: finalMemoryUsage.external,
          arrayBuffers: finalMemoryUsage.arrayBuffers,
        },
      });

      // Record CPU usage metrics
      await this.benchmarkService.recordMetric({
        name: `${method}_${endpoint}_cpu`,
        type: MetricType.CPU_USAGE,
        value: cpuTimeUsed / 1000, // Convert microseconds to milliseconds
        unit: 'ms',
        status,
        userId,
        sessionId,
        requestId,
        metadata: {
          endpoint,
          method,
          statusCode,
          userTime: cpuTimeUsed,
          systemTime: cpuTimeUsed,
        },
      });

      // Record response time metrics
      await this.benchmarkService.recordMetric({
        name: `${method}_${endpoint}_response_time`,
        type: MetricType.HTTP_REQUEST,
        value: duration,
        unit: 'ms',
        status,
        userId,
        sessionId,
        requestId,
        metadata: {
          endpoint,
          method,
          statusCode,
          memoryConsumed,
          cpuTimeUsed,
        },
      });

      // Log performance summary for monitoring
      this.logPerformanceSummary({
        endpoint,
        method,
        duration,
        memoryConsumed,
        cpuTimeUsed,
        statusCode,
        requestId,
      });

    } catch (error) {
      this.logger.error('Error recording comprehensive metrics', error);
    }
  }

  private determineMetricStatus(statusCode: number): MetricStatus {
    if (statusCode >= 200 && statusCode < 300) {
      return MetricStatus.SUCCESS;
    } else if (statusCode >= 400 && statusCode < 500) {
      return MetricStatus.WARNING;
    } else if (statusCode >= 500) {
      return MetricStatus.ERROR;
    } else {
      return MetricStatus.SUCCESS;
    }
  }

  private logPerformanceSummary({
    endpoint,
    method,
    duration,
    memoryConsumed,
    cpuTimeUsed,
    statusCode,
    requestId,
  }: {
    endpoint: string;
    method: string;
    duration: number;
    memoryConsumed: number;
    cpuTimeUsed: number;
    statusCode: number;
    requestId: string;
  }): void {
    const memoryMB = (memoryConsumed / 1024 / 1024).toFixed(2);
    const cpuTimeMS = (cpuTimeUsed / 1000).toFixed(2);
    
    const logLevel = this.getLogLevel(duration, memoryConsumed, statusCode);
    
    const message = `[${requestId}] ${method} ${endpoint} - ${statusCode} | ` +
      `Duration: ${duration.toFixed(2)}ms | Memory: ${memoryMB}MB | CPU: ${cpuTimeMS}ms`;

    switch (logLevel) {
      case 'error':
        this.logger.error(message);
        break;
      case 'warn':
        this.logger.warn(message);
        break;
      case 'debug':
        this.logger.debug(message);
        break;
      default:
        this.logger.log(message);
    }
  }

  private getLogLevel(duration: number, memoryConsumed: number, statusCode: number): string {
    // Log as error for server errors or extremely slow requests
    if (statusCode >= 500 || duration > 5000) {
      return 'error';
    }
    
    // Log as warning for client errors or slow requests
    if (statusCode >= 400 || duration > 1000 || memoryConsumed > 10 * 1024 * 1024) {
      return 'warn';
    }
    
    // Log as debug for very fast requests
    if (duration < 10) {
      return 'debug';
    }
    
    return 'log';
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private extractUserId(req: BenchmarkRequest): string | undefined {
    // Extract user ID from JWT token or session
    const authHeader = req.get('Authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        // In a real implementation, you would decode the JWT token here
        // For now, we'll extract a simple identifier from the token
        const token = authHeader.substring(7);
        // This is a placeholder - in production, decode JWT and extract user ID
        return `user_${token.substring(0, 8)}`;
      } catch (error) {
        this.logger.debug('Failed to extract user ID from token', error);
      }
    }
    return undefined;
  }

  private extractSessionId(req: BenchmarkRequest): string | undefined {
    // Extract session ID from cookies, headers, or create one
    return req.get('X-Session-ID') || 
           req.cookies?.sessionId || 
           req.get('X-Request-ID') ||
           undefined;
  }
}
