import { Injectable, Logger } from '@nestjs/common';
import * as os from 'os';
import * as process from 'process';

export interface EventLoopMetrics {
  lag: number; // Event loop lag in ms
  utilization: number; // Event loop utilization percentage
}

export interface GcMetrics {
  totalGcTime: number;
  totalGcCount: number;
  majorGcTime: number;
  majorGcCount: number;
  minorGcTime: number;
  minorGcCount: number;
  gcEvents: Array<{
    kind: string;
    duration: number;
    timestamp: number;
  }>;
}

@Injectable()
export class PerformanceService {
  private readonly logger = new Logger(PerformanceService.name);
  private readonly gcEvents: Array<{
    kind: string;
    duration: number;
    timestamp: number;
  }> = [];
  private eventLoopLag = 0;
  private eventLoopUtilization = 0;

  constructor() {
    this.setupGcMonitoring();
    this.setupEventLoopMonitoring();
  }

  /**
   * Get current memory usage
   */
  getMemoryUsage(): NodeJS.MemoryUsage {
    return process.memoryUsage();
  }

  /**
   * Get memory usage percentage
   */
  getMemoryUsagePercentage(): number {
    const memoryUsage = this.getMemoryUsage();
    const totalMemory = os.totalmem();
    return (memoryUsage.heapUsed / totalMemory) * 100;
  }

  /**
   * Get CPU usage
   */
  getCpuUsage(): NodeJS.CpuUsage {
    return process.cpuUsage();
  }

  /**
   * Get CPU usage percentage (simplified calculation)
   */
  getCpuUsagePercentage(): number {
    const cpuUsage = this.getCpuUsage();
    const totalUsage = cpuUsage.user + cpuUsage.system;
    return totalUsage / 1000000; // Convert to percentage
  }

  /**
   * Get event loop metrics
   */
  async getEventLoopMetrics(): Promise<EventLoopMetrics> {
    return {
      lag: this.eventLoopLag,
      utilization: this.eventLoopUtilization,
    };
  }

  /**
   * Get GC metrics
   */
  getGcMetrics(): GcMetrics {
    const totalGcTime = this.gcEvents.reduce((sum, event) => sum + event.duration, 0);
    const totalGcCount = this.gcEvents.length;
    
    const majorGcEvents = this.gcEvents.filter(event => 
      event.kind === 'Major' || event.kind === 'MajorIncrementalMarking'
    );
    const minorGcEvents = this.gcEvents.filter(event => 
      event.kind === 'Minor' || event.kind === 'Scavenge'
    );

    const majorGcTime = majorGcEvents.reduce((sum, event) => sum + event.duration, 0);
    const majorGcCount = majorGcEvents.length;
    const minorGcTime = minorGcEvents.reduce((sum, event) => sum + event.duration, 0);
    const minorGcCount = minorGcEvents.length;

    return {
      totalGcTime,
      totalGcCount,
      majorGcTime,
      majorGcCount,
      minorGcTime,
      minorGcCount,
      gcEvents: [...this.gcEvents], // Return a copy
    };
  }

  /**
   * Get system metrics
   */
  getSystemMetrics() {
    return {
      loadAverage: os.loadavg(),
      freeMemory: os.freemem(),
      totalMemory: os.totalmem(),
      cpuCount: os.cpus().length,
      uptime: os.uptime(),
      platform: os.platform(),
      arch: os.arch(),
      hostname: os.hostname(),
    };
  }

  /**
   * Get process metrics
   */
  getProcessMetrics() {
    return {
      pid: process.pid,
      ppid: process.ppid,
      uid: process.getuid ? process.getuid() : 0,
      gid: process.getgid ? process.getgid() : 0,
      cwd: process.cwd(),
      execPath: process.execPath,
      version: process.version,
      platform: process.platform,
      arch: process.arch,
      uptime: process.uptime(),
      memoryUsage: this.getMemoryUsage(),
      cpuUsage: this.getCpuUsage(),
    };
  }

  /**
   * Get comprehensive performance snapshot
   */
  async getPerformanceSnapshot() {
    const memoryUsage = this.getMemoryUsage();
    const memoryUsagePercentage = this.getMemoryUsagePercentage();
    const cpuUsage = this.getCpuUsage();
    const cpuUsagePercentage = this.getCpuUsagePercentage();
    const eventLoopMetrics = await this.getEventLoopMetrics();
    const gcMetrics = this.getGcMetrics();
    const systemMetrics = this.getSystemMetrics();
    const processMetrics = this.getProcessMetrics();

    return {
      timestamp: new Date(),
      uptime: process.uptime(),
      memory: {
        usage: memoryUsage,
        percentage: memoryUsagePercentage,
        system: {
          total: systemMetrics.totalMemory,
          free: systemMetrics.freeMemory,
          used: systemMetrics.totalMemory - systemMetrics.freeMemory,
        },
      },
      cpu: {
        usage: cpuUsage,
        percentage: cpuUsagePercentage,
        system: {
          loadAverage: systemMetrics.loadAverage,
          cpuCount: systemMetrics.cpuCount,
        },
      },
      eventLoop: eventLoopMetrics,
      gc: gcMetrics,
      system: systemMetrics,
      process: processMetrics,
    };
  }

  /**
   * Measure function execution time
   */
  async measureExecutionTime<T>(fn: () => Promise<T> | T): Promise<{ result: T; duration: number }> {
    const startTime = process.hrtime.bigint();
    const result = await fn();
    const endTime = process.hrtime.bigint();
    const duration = Number(endTime - startTime) / 1_000_000; // Convert to milliseconds

    return { result, duration };
  }

  /**
   * Measure memory usage of a function
   */
  async measureMemoryUsage<T>(fn: () => Promise<T> | T): Promise<{ result: T; memoryDelta: number }> {
    const beforeMemory = this.getMemoryUsage();
    const result = await fn();
    const afterMemory = this.getMemoryUsage();
    
    const memoryDelta = afterMemory.heapUsed - beforeMemory.heapUsed;

    return { result, memoryDelta };
  }

  /**
   * Get performance recommendations
   */
  getPerformanceRecommendations(): string[] {
    const recommendations: string[] = [];
    const memoryUsage = this.getMemoryUsage();
    const memoryPercentage = this.getMemoryUsagePercentage();
    const gcMetrics = this.getGcMetrics();

    // Memory recommendations
    if (memoryPercentage > 80) {
      recommendations.push('High memory usage detected. Consider optimizing memory usage or increasing heap size.');
    }

    if (memoryUsage.external > memoryUsage.heapUsed * 0.5) {
      recommendations.push('High external memory usage. Check for memory leaks in native modules.');
    }

    // GC recommendations
    if (gcMetrics.totalGcCount > 100) {
      recommendations.push('High GC frequency detected. Consider optimizing object creation and disposal.');
    }

    if (gcMetrics.majorGcTime > gcMetrics.totalGcTime * 0.8) {
      recommendations.push('High major GC time. Consider reducing object retention or increasing heap size.');
    }

    // Event loop recommendations
    if (this.eventLoopLag > 100) {
      recommendations.push('High event loop lag detected. Consider optimizing CPU-intensive operations.');
    }

    if (this.eventLoopUtilization > 0.8) {
      recommendations.push('High event loop utilization. Consider using worker threads for CPU-intensive tasks.');
    }

    return recommendations;
  }

  /**
   * Setup GC monitoring
   */
  private setupGcMonitoring(): void {
    if (process.env.NODE_ENV === 'production') {
      // Only enable GC monitoring in production to avoid performance impact
      return;
    }

    // This is a simplified GC monitoring setup
    // In production, you might want to use a more sophisticated approach
    const originalGc = (global as any).gc;
    if (originalGc) {
      const wrappedGc = async (): Promise<void> => {
        const startTime = process.hrtime.bigint();
        originalGc();
        const endTime = process.hrtime.bigint();
        const duration = Number(endTime - startTime) / 1_000_000; // Convert to milliseconds

        this.gcEvents.push({
          kind: 'Manual',
          duration,
          timestamp: Date.now(),
        });

        // Keep only last 1000 events to prevent memory leaks
        if (this.gcEvents.length > 1000) {
          this.gcEvents.splice(0, this.gcEvents.length - 1000);
        }
      };

      (global as any).gc = wrappedGc;
    }
  }

  /**
   * Setup event loop monitoring
   */
  private setupEventLoopMonitoring(): void {
    let lastCheck = process.hrtime.bigint();

    const checkEventLoop = () => {
      const now = process.hrtime.bigint();
      const lag = Number(now - lastCheck) / 1_000_000; // Convert to milliseconds
      
      this.eventLoopLag = Math.max(this.eventLoopLag * 0.9, lag); // Exponential moving average
      
      // Calculate utilization (simplified)
      const expectedInterval = 16; // ~60fps
      this.eventLoopUtilization = Math.min(1, lag / expectedInterval);

      lastCheck = now;
      setTimeout(checkEventLoop, 16);
    };

    checkEventLoop();
  }

  /**
   * Clear old GC events
   */
  clearOldGcEvents(maxAge: number = 300000): void { // 5 minutes default
    const cutoff = Date.now() - maxAge;
    const initialLength = this.gcEvents.length;
    
    for (let i = this.gcEvents.length - 1; i >= 0; i--) {
      if (this.gcEvents[i].timestamp < cutoff) {
        this.gcEvents.splice(i, 1);
      }
    }

    const removed = initialLength - this.gcEvents.length;
    if (removed > 0) {
      this.logger.debug(`Cleared ${removed} old GC events`);
    }
  }
}
