import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { WinstonModule } from 'nest-winston';

import { winstonConfig } from './config/winston.config';
import { databaseConfig } from './config/database.config';
import { validationSchema } from './config/validation.schema';
import { BenchmarkConfigModule } from './config/benchmark.config';

// Modules
import { HealthModule } from './modules/health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { TripsModule } from './modules/trips/trips.module';
import { BenchmarkModule } from './modules/benchmark/benchmark.module';
import { TranslationModule } from './modules/translation/translation.module';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema,
      validationOptions: {
        allowUnknown: true,
        abortEarly: true,
      },
    }),

    // Logging
    WinstonModule.forRoot(winstonConfig),

    // Database
    MongooseModule.forRootAsync({
      useFactory: (configService: ConfigService) => databaseConfig(configService),
      inject: [ConfigService],
    }),

            // Configuration modules
            BenchmarkConfigModule,

            // Application modules
            HealthModule,
            AuthModule,
            UsersModule,
            TripsModule,
            BenchmarkModule,
            TranslationModule,
  ],
})
export class AppModule {}
