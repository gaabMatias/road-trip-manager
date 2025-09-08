import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { HealthService } from './health.service';
import { HealthCheckDto } from './dto/health-check.dto';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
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
  @ApiOperation({ summary: 'Check if application is alive' })
  @ApiResponse({
    status: 200,
    description: 'Application is alive',
  })
  async live(): Promise<{ status: string }> {
    return { status: 'alive' };
  }
}
