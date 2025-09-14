import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { HealthService } from './health.service';
import { HealthCheckDto } from './dto/health-check.dto';
import { TrackHttpRequest } from '../benchmark/decorators/performance.decorator';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @TrackHttpRequest({
    name: 'health_check',
    description: 'Health check endpoint performance',
    thresholds: { warning: 100, error: 500 }
  })
  @ApiOperation({ summary: 'Get application health status' })
  @ApiResponse({
    status: 200,
    description: 'Health check successful',
    type: HealthCheckDto,
  })
  @ApiResponse({
    status: 503,
    description: 'Service unavailable',
  })
  async check(): Promise<HealthCheckDto> {
    return this.healthService.check();
  }

  @Get('ready')
  @TrackHttpRequest({
    name: 'health_ready',
    description: 'Health readiness check performance',
    thresholds: { warning: 50, error: 200 }
  })
  @ApiOperation({ summary: 'Check if application is ready to receive requests' })
  @ApiResponse({
    status: 200,
    description: 'Application is ready',
  })
  @ApiResponse({
    status: 503,
    description: 'Application is not ready',
  })
  async ready(): Promise<{ status: string }> {
    const isReady = await this.healthService.isReady();
    return { status: isReady ? 'ready' : 'not ready' };
  }

  @Get('live')
  @TrackHttpRequest({
    name: 'health_live',
    description: 'Health liveness check performance',
    thresholds: { warning: 10, error: 50 }
  })
  @ApiOperation({ summary: 'Check if application is alive' })
  @ApiResponse({
    status: 200,
    description: 'Application is alive',
  })
  async live(): Promise<{ status: string }> {
    return { status: 'alive' };
  }
}
