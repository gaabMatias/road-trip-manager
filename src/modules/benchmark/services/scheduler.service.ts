import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';
import { BenchmarkService } from './benchmark.service';
import { PerformanceService } from './performance.service';

@Injectable()
export class SchedulerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(SchedulerService.name);
  private snapshotInterval?: NodeJS.Timeout;

  constructor(
    private readonly configService: ConfigService,
    private readonly benchmarkService: BenchmarkService,
    private readonly performanceService: PerformanceService,
  ) {}

  async onModuleInit() {
    const benchmarkEnabled = this.configService.get<boolean>('BENCHMARK_ENABLED', true);
    
    if (benchmarkEnabled) {
      this.startSnapshotScheduler();
      this.logger.log('Benchmark scheduler started');
    } else {
      this.logger.log('Benchmark scheduler disabled');
    }
  }

  async onModuleDestroy() {
    if (this.snapshotInterval) {
      clearInterval(this.snapshotInterval);
      this.logger.log('Benchmark scheduler stopped');
    }
  }

  /**
   * Start the snapshot scheduler
   */
  private startSnapshotScheduler(): void {
    const interval = this.configService.get<number>('BENCHMARK_SNAPSHOT_INTERVAL', 60000);
    
    this.snapshotInterval = setInterval(async () => {
      try {
        await this.takeSnapshot();
      } catch (error) {
        this.logger.error('Failed to take performance snapshot', error);
      }
    }, interval);
  }

  /**
   * Take a performance snapshot
   */
  @Cron(CronExpression.EVERY_MINUTE)
  async takeSnapshot(): Promise<void> {
    try {
      const snapshot = await this.benchmarkService.takePerformanceSnapshot();
      this.logger.debug('Performance snapshot taken', { snapshotId: snapshot.id });
    } catch (error) {
      this.logger.error('Failed to take performance snapshot', error);
    }
  }

  /**
   * Clean up old metrics (run daily at 2 AM)
   */
  @Cron('0 2 * * *')
  async cleanupOldMetrics(): Promise<void> {
    try {
      const retentionDays = this.configService.get<number>('BENCHMARK_METRICS_RETENTION_DAYS', 30);
      const cutoffDate = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000);
      
      // This would be implemented to clean up old metrics from the database
      this.logger.log(`Cleaning up metrics older than ${retentionDays} days`, { cutoffDate });
      
      // TODO: Implement actual cleanup logic
    } catch (error) {
      this.logger.error('Failed to cleanup old metrics', error);
    }
  }

  /**
   * Generate performance report (run daily at 6 AM)
   */
  @Cron('0 6 * * *')
  async generateDailyReport(): Promise<void> {
    try {
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const today = new Date();
      
      const stats = await this.benchmarkService.getPerformanceStats({
        from: yesterday,
        to: today,
      });

      this.logger.log('Daily performance report generated', {
        totalRequests: stats.summary.totalRequests,
        avgResponseTime: stats.summary.avgResponseTime,
        errorRate: stats.summary.errorRate,
        memoryUsage: stats.summary.memoryUsage,
        cpuUsage: stats.summary.cpuUsage,
      });
    } catch (error) {
      this.logger.error('Failed to generate daily report', error);
    }
  }

  /**
   * Health check for benchmark system (run every 5 minutes)
   */
  @Cron('*/5 * * * *')
  async healthCheck(): Promise<void> {
    try {
      const recommendations = this.performanceService.getPerformanceRecommendations();
      
      if (recommendations.length > 0) {
        this.logger.warn('Performance recommendations detected', { recommendations });
      }
    } catch (error) {
      this.logger.error('Benchmark health check failed', error);
    }
  }
}
