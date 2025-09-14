import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { BenchmarkService } from '../services/benchmark.service';
import { MetricType, MetricStatus } from '../schemas/benchmark-metric.schema';

@Injectable()
export class PerformanceInterceptor implements NestInterceptor {
  private readonly logger = new Logger(PerformanceInterceptor.name);

  constructor(private readonly benchmarkService: BenchmarkService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const className = context.getClass().name;
    const methodName = context.getHandler().name;
    const startTime = process.hrtime.bigint();
    const initialMemory = process.memoryUsage();

    // Extract request information if available
    const request = context.switchToHttp().getRequest();
    const requestId = request?.requestId;
    const userId = request?.userId;
    const sessionId = request?.sessionId;

    const metricName = `${className}.${methodName}`;

    return next.handle().pipe(
      tap((data) => {
        const endTime = process.hrtime.bigint();
        const duration = Number(endTime - startTime) / 1_000_000; // Convert to milliseconds
        const finalMemory = process.memoryUsage();
        const memoryConsumed = finalMemory.heapUsed - initialMemory.heapUsed;

        // Record method performance metrics
        this.recordMethodMetrics({
          metricName,
          duration,
          memoryConsumed,
          status: MetricStatus.SUCCESS,
          requestId,
          userId,
          sessionId,
          metadata: {
            className,
            methodName,
            finalMemoryUsage: finalMemory,
            dataSize: this.calculateDataSize(data),
          },
        }).catch((error) => {
          this.logger.error('Failed to record method metrics', error);
        });
      }),
      catchError((error) => {
        const endTime = process.hrtime.bigint();
        const duration = Number(endTime - startTime) / 1_000_000;
        const finalMemory = process.memoryUsage();
        const memoryConsumed = finalMemory.heapUsed - initialMemory.heapUsed;

        // Record error metrics
        this.recordMethodMetrics({
          metricName,
          duration,
          memoryConsumed,
          status: MetricStatus.ERROR,
          requestId,
          userId,
          sessionId,
          errorMessage: error.message,
          stackTrace: error.stack,
          metadata: {
            className,
            methodName,
            errorName: error.name,
            finalMemoryUsage: finalMemory,
          },
        }).catch((recordError) => {
          this.logger.error('Failed to record error metrics', recordError);
        });

        throw error;
      }),
    );
  }

  private async recordMethodMetrics({
    metricName,
    duration,
    memoryConsumed,
    status,
    requestId,
    userId,
    sessionId,
    errorMessage,
    stackTrace,
    metadata,
  }: {
    metricName: string;
    duration: number;
    memoryConsumed: number;
    status: MetricStatus;
    requestId?: string;
    userId?: string;
    sessionId?: string;
    errorMessage?: string;
    stackTrace?: string;
    metadata?: Record<string, any>;
  }): Promise<void> {
    try {
      // Record execution time
      await this.benchmarkService.recordMetric({
        name: `${metricName}_execution_time`,
        type: MetricType.CUSTOM,
        value: duration,
        unit: 'ms',
        status,
        userId,
        sessionId,
        requestId,
        metadata: {
          ...metadata,
          errorMessage,
          stackTrace,
        },
      });

      // Record memory usage
      await this.benchmarkService.recordMetric({
        name: `${metricName}_memory_usage`,
        type: MetricType.MEMORY_USAGE,
        value: memoryConsumed,
        unit: 'bytes',
        status,
        userId,
        sessionId,
        requestId,
        metadata: {
          ...metadata,
          errorMessage,
          stackTrace,
        },
      });

      // Log method performance
      this.logMethodPerformance({
        metricName,
        duration,
        memoryConsumed,
        status,
        requestId,
      });

    } catch (error) {
      this.logger.error('Error recording method metrics', error);
    }
  }

  private logMethodPerformance({
    metricName,
    duration,
    memoryConsumed,
    status,
    requestId,
  }: {
    metricName: string;
    duration: number;
    memoryConsumed: number;
    status: MetricStatus;
    requestId?: string;
  }): void {
    const memoryMB = (memoryConsumed / 1024 / 1024).toFixed(2);
    const requestIdStr = requestId ? `[${requestId}] ` : '';
    
    const message = `${requestIdStr}${metricName} - ${status} | ` +
      `Duration: ${duration.toFixed(2)}ms | Memory: ${memoryMB}MB`;

    switch (status) {
      case MetricStatus.ERROR:
        this.logger.error(message);
        break;
      case MetricStatus.WARNING:
        this.logger.warn(message);
        break;
      case MetricStatus.TIMEOUT:
        this.logger.warn(message);
        break;
      default:
        if (duration > 1000) {
          this.logger.warn(message);
        } else if (duration < 10) {
          this.logger.debug(message);
        } else {
          this.logger.log(message);
        }
    }
  }

  private calculateDataSize(data: any): number {
    try {
      if (data === null || data === undefined) {
        return 0;
      }
      
      if (typeof data === 'string') {
        return Buffer.byteLength(data, 'utf8');
      }
      
      if (Buffer.isBuffer(data)) {
        return data.length;
      }
      
      if (Array.isArray(data)) {
        return data.reduce((total, item) => total + this.calculateDataSize(item), 0);
      }
      
      if (typeof data === 'object') {
        const jsonString = JSON.stringify(data);
        return Buffer.byteLength(jsonString, 'utf8');
      }
      
      return 0;
    } catch (error) {
      this.logger.debug('Failed to calculate data size', error);
      return 0;
    }
  }
}
