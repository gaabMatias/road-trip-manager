import { Injectable, Logger, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Trip, TripDocument } from '../schemas/trip.schema';
import { CreateTripDto } from '../dto/create-trip.dto';
import { UpdateTripDto } from '../dto/update-trip.dto';
import { TripResponseDto } from '../dto/trip-response.dto';
import { TripsRepository } from '../repositories/trips.repository';

@Injectable()
export class TripsService {
  private readonly logger = new Logger(TripsService.name);

  constructor(
    @InjectModel(Trip.name) private tripModel: Model<TripDocument>,
    private readonly tripsRepository: TripsRepository,
  ) {}

  async create(createTripDto: CreateTripDto, userId: string): Promise<TripResponseDto> {
    this.logger.log(`Creating trip for user: ${userId}`);

    const tripData = {
      ...createTripDto,
      userId,
    };

    const trip = await this.tripsRepository.create(tripData);
    
    this.logger.log(`Trip created successfully with ID: ${trip.id}`);
    
    return this.mapToResponseDto(trip);
  }

  async findAll(userId: string, query: any): Promise<TripResponseDto[]> {
    this.logger.log(`Retrieving trips for user: ${userId}`);
    
    const filter = { userId, ...query };
    const trips = await this.tripsRepository.findAll(filter);
    
    return trips.map(trip => this.mapToResponseDto(trip));
  }

  async findOne(id: string, userId: string): Promise<TripResponseDto> {
    this.logger.log(`Retrieving trip with ID: ${id} for user: ${userId}`);
    
    const trip = await this.tripsRepository.findById(id);
    
    if (!trip) {
      throw new NotFoundException('Trip not found');
    }

    // Check if user owns the trip
    if (trip.userId.toString() !== userId) {
      throw new ForbiddenException('You do not have permission to access this trip');
    }

    return this.mapToResponseDto(trip);
  }

  async update(id: string, updateTripDto: UpdateTripDto, userId: string): Promise<TripResponseDto> {
    this.logger.log(`Updating trip with ID: ${id} for user: ${userId}`);

    // Check if trip exists and user owns it
    const existingTrip = await this.tripsRepository.findById(id);
    if (!existingTrip) {
      throw new NotFoundException('Trip not found');
    }

    if (existingTrip.userId.toString() !== userId) {
      throw new ForbiddenException('You do not have permission to update this trip');
    }

    const trip = await this.tripsRepository.update(id, updateTripDto);
    
    if (!trip) {
      throw new NotFoundException('Trip not found');
    }
    
    this.logger.log(`Trip updated successfully with ID: ${id}`);
    
    return this.mapToResponseDto(trip);
  }

  async remove(id: string, userId: string): Promise<void> {
    this.logger.log(`Deleting trip with ID: ${id} for user: ${userId}`);

    // Check if trip exists and user owns it
    const existingTrip = await this.tripsRepository.findById(id);
    if (!existingTrip) {
      throw new NotFoundException('Trip not found');
    }

    if (existingTrip.userId.toString() !== userId) {
      throw new ForbiddenException('You do not have permission to delete this trip');
    }

    await this.tripsRepository.delete(id);
    
    this.logger.log(`Trip deleted successfully with ID: ${id}`);
  }

  private mapToResponseDto(trip: Trip): TripResponseDto {
    return {
      id: trip.id,
      title: trip.title,
      description: trip.description,
      startDate: trip.startDate,
      endDate: trip.endDate,
      status: trip.status,
      userId: trip.userId.toString(),
      destinations: trip.destinations,
      activities: trip.activities,
      accommodations: trip.accommodations,
      transportation: trip.transportation,
      totalBudget: trip.totalBudget,
      spentAmount: trip.spentAmount,
      tags: trip.tags,
      images: trip.images,
      settings: trip.settings,
    };
  }
}
 