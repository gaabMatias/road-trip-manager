import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { BenchmarkService } from '../services/benchmark.service';
import { MetricType, MetricStatus } from '../schemas/benchmark-metric.schema';
import { PERFORMANCE_METADATA_KEY, PerformanceOptions } from '../decorators/performance.decorator';

@Injectable()
export class DecoratorPerformanceInterceptor implements NestInterceptor {
  private readonly logger = new Logger(DecoratorPerformanceInterceptor.name);

  constructor(
    private readonly benchmarkService: BenchmarkService,
    private readonly reflector: Reflector,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const performanceOptions = this.reflector.get<PerformanceOptions>(
      PERFORMANCE_METADATA_KEY,
      context.getHandler(),
    );

    // If no performance decorator is applied, skip benchmarking
    if (!performanceOptions) {
      return next.handle();
    }

    const className = context.getClass().name;
    const methodName = context.getHandler().name;
    const startTime = process.hrtime.bigint();
    const initialMemory = process.memoryUsage();

    // Extract request information if available
    const request = context.switchToHttp().getRequest();
    const requestId = request?.requestId;
    const userId = request?.userId;
    const sessionId = request?.sessionId;

    // Use custom name if provided, otherwise use className.methodName
    const metricName = performanceOptions.name || `${className}.${methodName}`;

    return next.handle().pipe(
      tap((data) => {
        const endTime = process.hrtime.bigint();
        const duration = Number(endTime - startTime) / 1_000_000; // Convert to milliseconds
        const finalMemory = process.memoryUsage();
        const memoryConsumed = finalMemory.heapUsed - initialMemory.heapUsed;

        // Record method performance metrics with decorator options
        this.recordDecoratorMetrics({
          metricName,
          duration,
          memoryConsumed,
          status: MetricStatus.SUCCESS,
          requestId,
          userId,
          sessionId,
          options: performanceOptions,
          metadata: {
            className,
            methodName,
            finalMemoryUsage: finalMemory,
            dataSize: this.calculateDataSize(data),
          },
        }).catch((error) => {
          this.logger.error('Failed to record decorator metrics', error);
        });

        // Log performance if enabled
        if (performanceOptions.logPerformance) {
          this.logDecoratorPerformance({
            metricName,
            duration,
            memoryConsumed,
            status: MetricStatus.SUCCESS,
            requestId,
            options: performanceOptions,
          });
        }
      }),
      catchError((error) => {
        const endTime = process.hrtime.bigint();
        const duration = Number(endTime - startTime) / 1_000_000;
        const finalMemory = process.memoryUsage();
        const memoryConsumed = finalMemory.heapUsed - initialMemory.heapUsed;

        // Record error metrics
        this.recordDecoratorMetrics({
          metricName,
          duration,
          memoryConsumed,
          status: MetricStatus.ERROR,
          requestId,
          userId,
          sessionId,
          options: performanceOptions,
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

        // Log error performance if enabled
        if (performanceOptions.logPerformance) {
          this.logDecoratorPerformance({
            metricName,
            duration,
            memoryConsumed,
            status: MetricStatus.ERROR,
            requestId,
            options: performanceOptions,
            errorMessage: error.message,
          });
        }

        throw error;
      }),
    );
  }

  private async recordDecoratorMetrics({
    metricName,
    duration,
    memoryConsumed,
    status,
    requestId,
    userId,
    sessionId,
    options,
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
    options: PerformanceOptions;
    errorMessage?: string;
    stackTrace?: string;
    metadata?: Record<string, any>;
  }): Promise<void> {
    try {
      // Record execution time
      await this.benchmarkService.recordMetric({
        name: `${metricName}_execution_time`,
        type: options.type || MetricType.CUSTOM,
        value: duration,
        unit: 'ms',
        status,
        userId,
        sessionId,
        requestId,
        description: options.description,
        metadata: {
          ...options.metadata,
          ...metadata,
          errorMessage,
          stackTrace,
          decoratorOptions: options,
        },
      });

      // Record memory usage if significant
      if (memoryConsumed > 0) {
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
            ...options.metadata,
            ...metadata,
            errorMessage,
            stackTrace,
          },
        });
      }

    } catch (error) {
      this.logger.error('Error recording decorator metrics', error);
    }
  }

  private logDecoratorPerformance({
    metricName,
    duration,
    memoryConsumed,
    status,
    requestId,
    options,
    errorMessage,
  }: {
    metricName: string;
    duration: number;
    memoryConsumed: number;
    status: MetricStatus;
    requestId?: string;
    options: PerformanceOptions;
    errorMessage?: string;
  }): void {
    const memoryMB = (memoryConsumed / 1024 / 1024).toFixed(2);
    const requestIdStr = requestId ? `[${requestId}] ` : '';
    
    const message = `${requestIdStr}${metricName} - ${status} | ` +
      `Duration: ${duration.toFixed(2)}ms | Memory: ${memoryMB}MB`;

    // Determine log level based on thresholds
    const logLevel = this.getLogLevel(duration, memoryConsumed, status, options);
    
    switch (logLevel) {
      case 'error':
        this.logger.error(errorMessage ? `${message} | Error: ${errorMessage}` : message);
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

  private getLogLevel(
    duration: number,
    memoryConsumed: number,
    status: MetricStatus,
    options: PerformanceOptions,
  ): string {
    // Error status always logs as error
    if (status === MetricStatus.ERROR) {
      return 'error';
    }

    const thresholds = options.thresholds || {};
    
    // Check error threshold
    if (thresholds.error && (duration > thresholds.error || memoryConsumed > thresholds.error)) {
      return 'error';
    }
    
    // Check warning threshold
    if (thresholds.warning && (duration > thresholds.warning || memoryConsumed > thresholds.warning)) {
      return 'warn';
    }
    
    // Very fast operations log as debug
    if (duration < 10 && memoryConsumed < 1024 * 1024) { // < 10ms and < 1MB
      return 'debug';
    }
    
    return 'log';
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
