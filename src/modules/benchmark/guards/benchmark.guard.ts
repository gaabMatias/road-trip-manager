import { Injectable, CanActivate, ExecutionContext, Logger } from '@nestjs/common';
import { Request } from 'express';

@Injectable()
export class BenchmarkGuard implements CanActivate {
  private readonly logger = new Logger(BenchmarkGuard.name);

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const { method, path } = request;

    // Allow all requests for now
    // In production, you might want to add authentication or rate limiting
    this.logger.debug(`Benchmark guard allowing ${method} ${path}`);

    return true;
  }
}
