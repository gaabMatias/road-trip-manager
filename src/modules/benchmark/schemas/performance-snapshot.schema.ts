import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PerformanceSnapshotDocument = PerformanceSnapshot & Document & {
  id: string;
};

@Schema({ timestamps: true })
export class PerformanceSnapshot extends Document {
  @Prop({ required: true })
  timestamp!: Date;

  @Prop({ required: true })
  uptime!: number; // seconds

  // Memory metrics
  @Prop({ required: true, type: Object })
  memoryUsage!: {
    rss: number; // Resident Set Size
    heapTotal: number;
    heapUsed: number;
    external: number;
    arrayBuffers: number;
  };

  @Prop({ required: true })
  memoryUsagePercentage!: number;

  // CPU metrics
  @Prop({ required: true, type: Object })
  cpuUsage!: {
    user: number;
    system: number;
  };

  @Prop({ required: true })
  cpuUsagePercentage!: number;

  // Process metrics
  @Prop({ required: true, type: Object })
  processMetrics!: {
    pid: number;
    ppid: number;
    uid: number;
    gid: number;
    cwd: string;
    execPath: string;
    version: string;
    platform: string;
    arch: string;
  };

  // Event loop metrics
  @Prop({ required: true, type: Object })
  eventLoopMetrics!: {
    lag: number; // Event loop lag in ms
    utilization: number; // Event loop utilization percentage
  };

  // GC metrics
  @Prop({ required: true, type: Object })
  gcMetrics!: {
    totalGcTime: number;
    totalGcCount: number;
    majorGcTime: number;
    majorGcCount: number;
    minorGcTime: number;
    minorGcCount: number;
  };

  // System metrics
  @Prop({ required: true, type: Object })
  systemMetrics!: {
    loadAverage: number[];
    freeMemory: number;
    totalMemory: number;
    cpuCount: number;
  };

  // Application metrics
  @Prop({ required: true, type: Object })
  applicationMetrics!: {
    activeConnections: number;
    totalRequests: number;
    errorRate: number;
    responseTime: {
      min: number;
      max: number;
      avg: number;
      p50: number;
      p95: number;
      p99: number;
    };
  };

  @Prop({ type: Object })
  customMetrics?: Record<string, any>;

  @Prop()
  environment?: string;

  @Prop()
  version?: string;

  @Prop()
  instanceId?: string;
}

export const PerformanceSnapshotSchema = SchemaFactory.createForClass(PerformanceSnapshot);

// Indexes for better performance
PerformanceSnapshotSchema.index({ timestamp: -1 });
PerformanceSnapshotSchema.index({ environment: 1, timestamp: -1 });
PerformanceSnapshotSchema.index({ instanceId: 1, timestamp: -1 });
