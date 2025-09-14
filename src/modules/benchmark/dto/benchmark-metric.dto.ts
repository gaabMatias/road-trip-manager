import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString, IsNumber, IsOptional, IsObject, IsDateString } from 'class-validator';
import { MetricType, MetricStatus } from '../schemas/benchmark-metric.schema';

export class CreateBenchmarkMetricDto {
  @ApiProperty({ enum: MetricType })
  @IsEnum(MetricType)
  type!: MetricType;

  @ApiProperty()
  @IsString()
  name!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty()
  @IsNumber()
  value!: number;

  @ApiProperty()
  @IsString()
  unit!: string;

  @ApiProperty({ enum: MetricStatus, required: false })
  @IsOptional()
  @IsEnum(MetricStatus)
  status?: MetricStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  endpoint?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  method?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  statusCode?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  sessionId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  requestId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  tags?: Record<string, string>;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  errorMessage?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  stackTrace?: string;
}

export class BenchmarkMetricResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty({ enum: MetricType })
  type!: MetricType;

  @ApiProperty()
  name!: string;

  @ApiProperty({ required: false })
  description?: string;

  @ApiProperty()
  value!: number;

  @ApiProperty()
  unit!: string;

  @ApiProperty({ enum: MetricStatus })
  status!: MetricStatus;

  @ApiProperty({ required: false })
  metadata?: Record<string, any>;

  @ApiProperty({ required: false })
  endpoint?: string;

  @ApiProperty({ required: false })
  method?: string;

  @ApiProperty({ required: false })
  statusCode?: number;

  @ApiProperty({ required: false })
  userId?: string;

  @ApiProperty({ required: false })
  sessionId?: string;

  @ApiProperty({ required: false })
  requestId?: string;

  @ApiProperty({ required: false })
  tags?: Record<string, string>;

  @ApiProperty()
  timestamp!: Date;

  @ApiProperty()
  count!: number;

  @ApiProperty({ required: false })
  errorMessage?: string;

  @ApiProperty({ required: false })
  stackTrace?: string;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}

export class PerformanceStatsQueryDto {
  @ApiProperty()
  @IsDateString()
  from!: string;

  @ApiProperty()
  @IsDateString()
  to!: string;
}

export class BenchmarkTestDto {
  @ApiProperty()
  @IsString()
  name!: string;

  @ApiProperty()
  @IsNumber()
  iterations!: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  concurrency?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  testFunction?: string;
}
