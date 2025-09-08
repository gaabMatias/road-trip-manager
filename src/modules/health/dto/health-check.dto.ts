import { ApiProperty } from '@nestjs/swagger';

export class MemoryUsageDto {
  @ApiProperty({ description: 'Used memory in MB' })
  used!: number;

  @ApiProperty({ description: 'Total memory in MB' })
  total!: number;

  @ApiProperty({ description: 'External memory in MB' })
  external!: number;
}

export class DatabaseStatusDto {
  @ApiProperty({ description: 'Database connection status' })
  status!: string;
}

export class HealthCheckDto {
  @ApiProperty({ description: 'Overall health status' })
  status!: string;

  @ApiProperty({ description: 'Health check timestamp' })
  timestamp!: string;

  @ApiProperty({ description: 'Application uptime in seconds' })
  uptime!: number;

  @ApiProperty({ description: 'Memory usage information', type: MemoryUsageDto })
  memory!: MemoryUsageDto;

  @ApiProperty({ description: 'Database status', type: DatabaseStatusDto })
  database!: DatabaseStatusDto;

  @ApiProperty({ description: 'Response time' })
  responseTime!: string;

  @ApiProperty({ description: 'Current environment' })
  environment!: string;

  @ApiProperty({ description: 'Error message if any', required: false })
  error?: string;
}
