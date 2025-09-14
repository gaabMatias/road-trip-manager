import { Module, Global } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ScheduleModule } from '@nestjs/schedule';

import { BenchmarkService } from './services/benchmark.service';
import { MetricsService } from './services/metrics.service';
import { PerformanceService } from './services/performance.service';
import { SchedulerService } from './services/scheduler.service';
import { BenchmarkController } from './controllers/benchmark.controller';
import { BenchmarkMiddleware } from './middleware/benchmark.middleware';
import { GlobalBenchmarkMiddleware } from './middleware/global-benchmark.middleware';
import { PerformanceBenchmarkMiddleware } from './middleware/performance-benchmark.middleware';
import { BenchmarkInterceptor } from './interceptors/benchmark.interceptor';
import { PerformanceInterceptor } from './interceptors/performance.interceptor';
import { DecoratorPerformanceInterceptor } from './interceptors/decorator-performance.interceptor';
import { BenchmarkGuard } from './guards/benchmark.guard';

// Schemas
import { BenchmarkMetric, BenchmarkMetricSchema } from './schemas/benchmark-metric.schema';
import { PerformanceSnapshot, PerformanceSnapshotSchema } from './schemas/performance-snapshot.schema';

@Global()
@Module({
  imports: [
    ScheduleModule.forRoot(),
    MongooseModule.forFeature([
      { name: BenchmarkMetric.name, schema: BenchmarkMetricSchema },
      { name: PerformanceSnapshot.name, schema: PerformanceSnapshotSchema },
    ]),
  ],
          providers: [
            BenchmarkService,
            MetricsService,
            PerformanceService,
            SchedulerService,
            BenchmarkMiddleware,
            GlobalBenchmarkMiddleware,
            PerformanceBenchmarkMiddleware,
            BenchmarkInterceptor,
            PerformanceInterceptor,
            DecoratorPerformanceInterceptor,
            BenchmarkGuard,
          ],
  controllers: [BenchmarkController],
  exports: [
    BenchmarkService,
    MetricsService,
    PerformanceService,
    SchedulerService,
    BenchmarkMiddleware,
    GlobalBenchmarkMiddleware,
    PerformanceBenchmarkMiddleware,
    BenchmarkInterceptor,
    PerformanceInterceptor,
    DecoratorPerformanceInterceptor,
    BenchmarkGuard,
  ],
})
export class BenchmarkModule {}
