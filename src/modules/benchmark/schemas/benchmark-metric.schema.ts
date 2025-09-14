import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type BenchmarkMetricDocument = BenchmarkMetric & Document & {
  id: string;
};

export enum MetricType {
  HTTP_REQUEST = 'http_request',
  DATABASE_QUERY = 'database_query',
  EXTERNAL_API = 'external_api',
  CACHE_OPERATION = 'cache_operation',
  MEMORY_USAGE = 'memory_usage',
  CPU_USAGE = 'cpu_usage',
  GC_COLLECTION = 'gc_collection',
  CUSTOM = 'custom',
}

export enum MetricStatus {
  SUCCESS = 'success',
  ERROR = 'error',
  TIMEOUT = 'timeout',
  WARNING = 'warning',
}

@Schema({ timestamps: true })
export class BenchmarkMetric extends Document {
  @Prop({ required: true, enum: MetricType })
  type!: MetricType;

  @Prop({ required: true })
  name!: string;

  @Prop()
  description?: string;

  @Prop({ required: true })
  value!: number;

  @Prop({ required: true })
  unit!: string; // ms, bytes, count, percentage

  @Prop({ enum: MetricStatus, default: MetricStatus.SUCCESS })
  status!: MetricStatus;

  @Prop({ type: Object })
  metadata?: Record<string, any>;

  @Prop()
  endpoint?: string;

  @Prop()
  method?: string;

  @Prop()
  statusCode?: number;

  @Prop()
  userId?: string;

  @Prop()
  sessionId?: string;

  @Prop()
  requestId?: string;

  @Prop({ type: Object })
  tags?: Record<string, string>;

  @Prop({ default: Date.now })
  timestamp!: Date;

  @Prop({ default: 1 })
  count!: number;

  @Prop()
  errorMessage?: string;

  @Prop()
  stackTrace?: string;
}

export const BenchmarkMetricSchema = SchemaFactory.createForClass(BenchmarkMetric);

// Indexes for better performance
BenchmarkMetricSchema.index({ type: 1, timestamp: -1 });
BenchmarkMetricSchema.index({ name: 1, timestamp: -1 });
BenchmarkMetricSchema.index({ status: 1, timestamp: -1 });
BenchmarkMetricSchema.index({ userId: 1, timestamp: -1 });
BenchmarkMetricSchema.index({ endpoint: 1, method: 1, timestamp: -1 });
