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
import { MetricStatus } from '../schemas/benchmark-metric.schema';

@Injectable()
export class BenchmarkInterceptor implements NestInterceptor {
  private readonly logger = new Logger(BenchmarkInterceptor.name);

  constructor(private readonly benchmarkService: BenchmarkService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    const className = context.getClass().name;
    const methodName = context.getHandler().name;

    const startTime = process.hrtime.bigint();

    return next.handle().pipe(
      tap((data) => {
        const endTime = process.hrtime.bigint();
        const duration = Number(endTime - startTime) / 1_000_000; // Convert to milliseconds

        // Record method execution metrics
        this.recordMethodMetrics(
          className,
          methodName,
          duration,
          true,
          request,
          response,
          data,
        ).catch((error) => {
          this.logger.error('Failed to record method metrics', error);
        });
      }),
      catchError((error) => {
        const endTime = process.hrtime.bigint();
        const duration = Number(endTime - startTime) / 1_000_000; // Convert to milliseconds

        // Record method execution metrics for errors
        this.recordMethodMetrics(
          className,
          methodName,
          duration,
          false,
          request,
          response,
          null,
          error,
        ).catch((err) => {
          this.logger.error('Failed to record method error metrics', err);
        });

        throw error;
      }),
    );
  }

  private async recordMethodMetrics(
    className: string,
    methodName: string,
    duration: number,
    success: boolean,
    request: any,
    response: any,
    data?: any,
    error?: Error,
  ): Promise<void> {
    try {
      await this.benchmarkService.recordMetric({
        name: `${className}.${methodName}`,
        type: 'custom' as any,
        description: `Method execution: ${className}.${methodName}`,
        value: duration,
        unit: 'ms',
        status: success ? MetricStatus.SUCCESS : MetricStatus.ERROR,
        metadata: {
          className,
          methodName,
          success,
          dataSize: data ? JSON.stringify(data).length : 0,
          errorMessage: error?.message,
          stackTrace: error?.stack,
        },
        tags: {
          class: className,
          method: methodName,
          success: success.toString(),
        },
        userId: request.userId,
        sessionId: request.sessionId,
        requestId: request.requestId,
        endpoint: request.route?.path || request.path,
        method: request.method,
        statusCode: response.statusCode,
      });
    } catch (err) {
      this.logger.error('Error recording method metrics', err);
    }
  }
}
