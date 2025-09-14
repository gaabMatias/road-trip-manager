import { Controller, Get, Post, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiBody } from '@nestjs/swagger';

import { BenchmarkService } from '../services/benchmark.service';
import { MetricsService } from '../services/metrics.service';
import { PerformanceService } from '../services/performance.service';
import { BenchmarkGuard } from '../guards/benchmark.guard';

export class PerformanceStatsDto {
  from!: Date;
  to!: Date;
}

export class BenchmarkTestDto {
  name!: string;
  iterations!: number;
  concurrency?: number;
  testFunction?: string;
}

@ApiTags('Benchmark')
@Controller('benchmark')
@UseGuards(BenchmarkGuard)
export class BenchmarkController {
  constructor(
    private readonly benchmarkService: BenchmarkService,
    private readonly metricsService: MetricsService,
    private readonly performanceService: PerformanceService,
  ) {}

  @Get('metrics')
  @ApiOperation({ summary: 'Get Prometheus metrics' })
  @ApiResponse({ status: 200, description: 'Prometheus metrics in text format' })
  async getMetrics(): Promise<string> {
    return this.metricsService.getMetrics();
  }

  @Get('performance/snapshot')
  @ApiOperation({ summary: 'Get current performance snapshot' })
  @ApiResponse({ status: 200, description: 'Current performance snapshot' })
  async getPerformanceSnapshot() {
    return this.performanceService.getPerformanceSnapshot();
  }

  @Get('performance/stats')
  @ApiOperation({ summary: 'Get performance statistics' })
  @ApiQuery({ name: 'from', required: true, type: Date })
  @ApiQuery({ name: 'to', required: true, type: Date })
  @ApiResponse({ status: 200, description: 'Performance statistics for the given time range' })
  async getPerformanceStats(
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    const timeRange = {
      from: new Date(from),
      to: new Date(to),
    };

    return this.benchmarkService.getPerformanceStats(timeRange);
  }

  @Get('performance/recommendations')
  @ApiOperation({ summary: 'Get performance recommendations' })
  @ApiResponse({ status: 200, description: 'Performance optimization recommendations' })
  async getPerformanceRecommendations() {
    return {
      recommendations: this.performanceService.getPerformanceRecommendations(),
      timestamp: new Date(),
    };
  }

  @Get('health')
  @ApiOperation({ summary: 'Get benchmark system health' })
  @ApiResponse({ status: 200, description: 'Benchmark system health status' })
  async getHealth() {
    const snapshot = await this.performanceService.getPerformanceSnapshot();
    const recommendations = this.performanceService.getPerformanceRecommendations();

    const health = {
      status: recommendations.length === 0 ? 'healthy' : 'warning',
      timestamp: new Date(),
      metrics: {
        memory: {
          usage: snapshot.memory.percentage,
          status: snapshot.memory.percentage > 80 ? 'warning' : 'healthy',
        },
        cpu: {
          usage: snapshot.cpu.percentage,
          status: snapshot.cpu.percentage > 80 ? 'warning' : 'healthy',
        },
        eventLoop: {
          lag: snapshot.eventLoop.lag,
          utilization: snapshot.eventLoop.utilization,
          status: snapshot.eventLoop.lag > 100 ? 'warning' : 'healthy',
        },
        gc: {
          totalTime: snapshot.gc.totalGcTime,
          totalCount: snapshot.gc.totalGcCount,
          status: snapshot.gc.totalGcCount > 100 ? 'warning' : 'healthy',
        },
      },
      recommendations,
    };

    return health;
  }

  @Post('snapshot')
  @ApiOperation({ summary: 'Take a performance snapshot' })
  @ApiResponse({ status: 201, description: 'Performance snapshot created' })
  async takeSnapshot() {
    const snapshot = await this.benchmarkService.takePerformanceSnapshot();
    return {
      id: snapshot.id,
      timestamp: snapshot.timestamp,
      message: 'Performance snapshot created successfully',
    };
  }

  @Post('test')
  @ApiOperation({ summary: 'Run a benchmark test' })
  @ApiBody({ type: BenchmarkTestDto })
  @ApiResponse({ status: 200, description: 'Benchmark test results' })
  async runBenchmarkTest(@Body() testDto: BenchmarkTestDto) {
    const { name, iterations, concurrency = 1 } = testDto;

    const results = {
      name,
      iterations,
      concurrency,
      startTime: new Date(),
      results: [] as any[],
      summary: {
        totalDuration: 0,
        averageDuration: 0,
        minDuration: Infinity,
        maxDuration: 0,
        successCount: 0,
        errorCount: 0,
        throughput: 0,
      },
    };

    const startTime = process.hrtime.bigint();

    for (let i = 0; i < iterations; i++) {
      try {
        const { result, benchmark } = await this.benchmarkService.benchmark(
          {
            name: `benchmark_test_${name}`,
            type: 'custom' as any,
            description: `Benchmark test: ${name}`,
            metadata: { iteration: i, testName: name },
          },
          async () => {
            // Simulate some work
            await new Promise(resolve => setTimeout(resolve, Math.random() * 10));
            return { iteration: i, timestamp: Date.now() };
          },
        );

        results.results.push({
          iteration: i,
          duration: benchmark.duration,
          success: benchmark.success,
          result,
        });

        results.summary.successCount++;
        results.summary.minDuration = Math.min(results.summary.minDuration, benchmark.duration);
        results.summary.maxDuration = Math.max(results.summary.maxDuration, benchmark.duration);

      } catch (error) {
        results.results.push({
          iteration: i,
          duration: 0,
          success: false,
          error: (error as Error).message,
        });

        results.summary.errorCount++;
      }
    }

    const endTime = process.hrtime.bigint();
    results.summary.totalDuration = Number(endTime - startTime) / 1_000_000; // Convert to milliseconds
    results.summary.averageDuration = results.results.reduce((sum, r) => sum + r.duration, 0) / results.results.length;
    results.summary.throughput = (results.summary.successCount / results.summary.totalDuration) * 1000; // Operations per second

    return {
      ...results,
      endTime: new Date(),
    };
  }

  @Get('memory')
  @ApiOperation({ summary: 'Get memory usage information' })
  @ApiResponse({ status: 200, description: 'Memory usage information' })
  async getMemoryUsage() {
    const memoryUsage = this.performanceService.getMemoryUsage();
    const memoryPercentage = this.performanceService.getMemoryUsagePercentage();
    const systemMetrics = this.performanceService.getSystemMetrics();

    return {
      process: {
        ...memoryUsage,
        percentage: memoryPercentage,
      },
      system: {
        total: systemMetrics.totalMemory,
        free: systemMetrics.freeMemory,
        used: systemMetrics.totalMemory - systemMetrics.freeMemory,
        percentage: ((systemMetrics.totalMemory - systemMetrics.freeMemory) / systemMetrics.totalMemory) * 100,
      },
      recommendations: this.performanceService.getPerformanceRecommendations().filter(r => 
        r.toLowerCase().includes('memory')
      ),
    };
  }

  @Get('cpu')
  @ApiOperation({ summary: 'Get CPU usage information' })
  @ApiResponse({ status: 200, description: 'CPU usage information' })
  async getCpuUsage() {
    const cpuUsage = this.performanceService.getCpuUsage();
    const cpuPercentage = this.performanceService.getCpuUsagePercentage();
    const systemMetrics = this.performanceService.getSystemMetrics();

    return {
      process: {
        ...cpuUsage,
        percentage: cpuPercentage,
      },
      system: {
        loadAverage: systemMetrics.loadAverage,
        cpuCount: systemMetrics.cpuCount,
        uptime: systemMetrics.uptime,
      },
      recommendations: this.performanceService.getPerformanceRecommendations().filter(r => 
        r.toLowerCase().includes('cpu') || r.toLowerCase().includes('event loop')
      ),
    };
  }

  @Get('gc')
  @ApiOperation({ summary: 'Get garbage collection metrics' })
  @ApiResponse({ status: 200, description: 'Garbage collection metrics' })
  async getGcMetrics() {
    const gcMetrics = this.performanceService.getGcMetrics();

    return {
      ...gcMetrics,
      recommendations: this.performanceService.getPerformanceRecommendations().filter(r => 
        r.toLowerCase().includes('gc') || r.toLowerCase().includes('garbage')
      ),
    };
  }
}
