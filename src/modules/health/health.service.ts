import { Injectable, Logger } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { HealthCheckDto } from './dto/health-check.dto';

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);

  constructor(
    @InjectConnection() private readonly connection: Connection,
  ) {}

  async check(): Promise<HealthCheckDto> {
    const startTime = Date.now();
    
    try {
      // Check database connection
      const dbStatus = await this.checkDatabase();
      
      // Check memory usage
      const memoryUsage = process.memoryUsage();
      
      // Check uptime
      const uptime = process.uptime();

      const responseTime = Date.now() - startTime;

      return {
        status: dbStatus ? 'ok' : 'error',
        timestamp: new Date().toISOString(),
        uptime: Math.floor(uptime),
        memory: {
          used: Math.round(memoryUsage.heapUsed / 1024 / 1024), // MB
          total: Math.round(memoryUsage.heapTotal / 1024 / 1024), // MB
          external: Math.round(memoryUsage.external / 1024 / 1024), // MB
        },
        database: {
          status: dbStatus ? 'connected' : 'disconnected',
        },
        responseTime: `${responseTime}ms`,
        environment: process.env['NODE_ENV'] || 'development',
      };
    } catch (error) {
      this.logger.error('Health check failed', error);
      
      return {
        status: 'error',
        timestamp: new Date().toISOString(),
        uptime: Math.floor(process.uptime()),
        memory: {
          used: 0,
          total: 0,
          external: 0,
        },
        database: {
          status: 'error',
        },
        responseTime: `${Date.now() - startTime}ms`,
        environment: process.env['NODE_ENV'] || 'development',
        error: (error as Error).message,
      };
    }
  }

  async isReady(): Promise<boolean> {
    try {
      const dbStatus = await this.checkDatabase();
      return dbStatus;
    } catch (error) {
      this.logger.error('Readiness check failed', error);
      return false;
    }
  }

  private async checkDatabase(): Promise<boolean> {
    try {
      const dbState = this.connection.readyState;
      return dbState === 1; // 1 = connected
    } catch (error) {
      this.logger.error('Database check failed', error);
      return false;
    }
  }
}
