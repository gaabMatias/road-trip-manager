import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { TripsController } from './controllers/trips.controller';
import { TripsService } from './services/trips.service';
import { Trip, TripSchema } from './schemas/trip.schema';
import { TripsRepository } from './repositories/trips.repository';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Trip.name, schema: TripSchema }]),
  ],
  controllers: [TripsController],
  providers: [TripsService, TripsRepository],
  exports: [TripsService, TripsRepository],
})
export class TripsModule {}
