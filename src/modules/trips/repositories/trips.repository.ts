import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';

import { Trip, TripDocument } from '../schemas/trip.schema';
import { BaseRepository } from '@/interfaces/base.interface';
import { CreateTripDto } from '../dto/create-trip.dto';
import { UpdateTripDto } from '../dto/update-trip.dto';

@Injectable()
export class TripsRepository implements BaseRepository<Trip> {
  private readonly logger = new Logger(TripsRepository.name);

  constructor(
    @InjectModel(Trip.name) private tripModel: Model<TripDocument>,
  ) {}

  async findById(id: string): Promise<Trip | null> {
    this.logger.debug(`Finding trip by ID: ${id}`);
    
    const trip = await this.tripModel.findById(id).exec();
    return trip ? trip.toObject() : null;
  }

  async findAll(filter?: Partial<Trip>): Promise<Trip[]> {
    this.logger.debug('Finding all trips');
    
    const query = filter ? { ...filter } : {};
    const trips = await this.tripModel.find(query as FilterQuery<TripDocument>).exec();
    return trips.map(trip => trip.toObject());
  }

  async create(createTripDto: CreateTripDto & { userId: string }): Promise<Trip> {
    this.logger.debug(`Creating trip: ${createTripDto.title}`);
    
    const trip = new this.tripModel(createTripDto);
    const savedTrip = await trip.save();
    return savedTrip.toObject();
  }

  async update(id: string, updateTripDto: UpdateTripDto): Promise<Trip | null> {
    this.logger.debug(`Updating trip with ID: ${id}`);
    
    const trip = await this.tripModel
      .findByIdAndUpdate(id, updateTripDto, { new: true })
      .exec();
    
    return trip ? trip.toObject() : null;
  }

  async delete(id: string): Promise<boolean> {
    this.logger.debug(`Deleting trip with ID: ${id}`);
    
    const result = await this.tripModel.findByIdAndDelete(id).exec();
    return !!result;
  }

  async exists(id: string): Promise<boolean> {
    this.logger.debug(`Checking if trip exists with ID: ${id}`);
    
    const count = await this.tripModel.countDocuments({ _id: id }).exec();
    return count > 0;
  }

  async findByUserId(userId: string, filter?: Partial<Trip>): Promise<Trip[]> {
    this.logger.debug(`Finding trips for user: ${userId}`);
    
    const query = { userId, ...filter };
    const trips = await this.tripModel.find(query as FilterQuery<TripDocument>).exec();
    return trips.map(trip => trip.toObject());
  }
}
