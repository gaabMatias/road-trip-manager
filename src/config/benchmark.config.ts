import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { PerformanceBenchmarkMiddleware } from '../modules/benchmark/middleware/performance-benchmark.middleware';
import { DecoratorPerformanceInterceptor } from '../modules/benchmark/interceptors/decorator-performance.interceptor';

@Module({
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: DecoratorPerformanceInterceptor,
    },
  ],
})
export class BenchmarkConfigModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Apply performance benchmark middleware to all routes
    consumer
      .apply(PerformanceBenchmarkMiddleware)
      .forRoutes('*');
  }
}
