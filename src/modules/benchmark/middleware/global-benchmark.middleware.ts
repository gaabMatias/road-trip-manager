import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { BenchmarkService } from '../services/benchmark.service';
import { BenchmarkRequest } from '../interfaces/request.interface';

@Injectable()
export class GlobalBenchmarkMiddleware implements NestMiddleware {
  private readonly logger = new Logger(GlobalBenchmarkMiddleware.name);

  constructor(private readonly benchmarkService: BenchmarkService) {}

  use(req: BenchmarkRequest, res: Response, next: NextFunction): void {
    const startTime = process.hrtime.bigint();
    const requestId = this.generateRequestId();
    const userId = this.extractUserId(req);
    const sessionId = this.extractSessionId(req);

    // Add request metadata
    req['requestId'] = requestId;
    req['userId'] = userId;
    req['sessionId'] = sessionId;
    req['startTime'] = startTime;

    // Override res.end to capture response metrics
    const originalEnd = res.end;
    res.end = (chunk?: any, encoding?: any, cb?: any) => {
      const endTime = process.hrtime.bigint();
      const duration = Number(endTime - startTime) / 1_000_000; // Convert to milliseconds

      // Record HTTP request metrics asynchronously
      this.recordHttpMetrics(req, res, duration, requestId, userId, sessionId)
        .catch((error) => {
          this.logger.error('Failed to record HTTP metrics', error);
        });

      // Call original end method
      return originalEnd.call(res, chunk, encoding, cb);
    };

    next();
  }

  private async recordHttpMetrics(
    req: BenchmarkRequest,
    res: Response,
    duration: number,
    requestId: string,
    userId?: string,
    sessionId?: string,
  ): Promise<void> {
    try {
      await this.benchmarkService.recordHttpRequest({
        method: req.method,
        endpoint: req.route?.path || req.path,
        statusCode: res.statusCode,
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
        },
      });
    } catch (error) {
      this.logger.error('Error recording HTTP metrics', error);
    }
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private extractUserId(req: BenchmarkRequest): string | undefined {
    // Extract user ID from JWT token or session
    // This is a simplified implementation
    const authHeader = req.get('Authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      // In a real implementation, you would decode the JWT token here
      // For now, we'll return undefined
      return undefined;
    }
    return undefined;
  }

  private extractSessionId(req: BenchmarkRequest): string | undefined {
    // Extract session ID from cookies or headers
    return req.get('X-Session-ID') || req.cookies?.sessionId;
  }
}
