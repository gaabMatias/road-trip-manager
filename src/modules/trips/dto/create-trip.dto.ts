import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsDateString, IsNumber, IsArray, IsEnum, IsObject, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { TripStatus } from '@/types/common.types';

export class DestinationDto {
  @ApiProperty({ description: 'Destination name' })
  @IsString()
  name!: string;

  @ApiProperty({ description: 'Destination address' })
  @IsString()
  address!: string;

  @ApiProperty({ description: 'Destination coordinates' })
  @IsObject()
  coordinates!: {
    lat: number;
    lng: number;
  };

  @ApiProperty({ description: 'Start date for this destination' })
  @IsDateString()
  startDate!: string;

  @ApiProperty({ description: 'End date for this destination' })
  @IsDateString()
  endDate!: string;

  @ApiProperty({ description: 'Notes for this destination', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class ActivityDto {
  @ApiProperty({ description: 'Activity name' })
  @IsString()
  name!: string;

  @ApiProperty({ description: 'Activity description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Activity date' })
  @IsDateString()
  date!: string;

  @ApiProperty({ description: 'Activity location' })
  @IsString()
  location!: string;

  @ApiProperty({ description: 'Activity cost', required: false })
  @IsOptional()
  @IsNumber()
  cost?: number;

  @ApiProperty({ description: 'Activity notes', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class AccommodationDto {
  @ApiProperty({ description: 'Accommodation name' })
  @IsString()
  name!: string;

  @ApiProperty({ description: 'Accommodation address' })
  @IsString()
  address!: string;

  @ApiProperty({ description: 'Check-in date' })
  @IsDateString()
  checkIn!: string;

  @ApiProperty({ description: 'Check-out date' })
  @IsDateString()
  checkOut!: string;

  @ApiProperty({ description: 'Accommodation cost', required: false })
  @IsOptional()
  @IsNumber()
  cost?: number;

  @ApiProperty({ description: 'Booking reference', required: false })
  @IsOptional()
  @IsString()
  bookingReference?: string;

  @ApiProperty({ description: 'Accommodation notes', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class TransportationDto {
  @ApiProperty({ description: 'Transportation type' })
  @IsString()
  type!: string;

  @ApiProperty({ description: 'Departure location' })
  @IsString()
  from!: string;

  @ApiProperty({ description: 'Arrival location' })
  @IsString()
  to!: string;

  @ApiProperty({ description: 'Departure date and time' })
  @IsDateString()
  departure!: string;

  @ApiProperty({ description: 'Arrival date and time' })
  @IsDateString()
  arrival!: string;

  @ApiProperty({ description: 'Transportation cost', required: false })
  @IsOptional()
  @IsNumber()
  cost?: number;

  @ApiProperty({ description: 'Booking reference', required: false })
  @IsOptional()
  @IsString()
  bookingReference?: string;

  @ApiProperty({ description: 'Transportation notes', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class TripSettingsDto {
  @ApiProperty({ description: 'Whether trip is public' })
  @IsOptional()
  isPublic?: boolean;

  @ApiProperty({ description: 'Whether comments are allowed' })
  @IsOptional()
  allowComments?: boolean;

  @ApiProperty({ description: 'Whether sharing is allowed' })
  @IsOptional()
  allowSharing?: boolean;
}

export class CreateTripDto {
  @ApiProperty({ description: 'Trip title' })
  @IsString()
  title!: string;

  @ApiProperty({ description: 'Trip description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Trip start date' })
  @IsDateString()
  startDate!: string;

  @ApiProperty({ description: 'Trip end date' })
  @IsDateString()
  endDate!: string;

  @ApiProperty({ description: 'Trip status', enum: TripStatus, default: 'draft' })
  @IsOptional()
  @IsEnum(TripStatus)
  status?: TripStatus;

  @ApiProperty({ description: 'Trip destinations', type: [DestinationDto], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DestinationDto)
  destinations?: DestinationDto[];

  @ApiProperty({ description: 'Trip activities', type: [ActivityDto], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ActivityDto)
  activities?: ActivityDto[];

  @ApiProperty({ description: 'Trip accommodations', type: [AccommodationDto], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AccommodationDto)
  accommodations?: AccommodationDto[];

  @ApiProperty({ description: 'Trip transportation', type: [TransportationDto], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TransportationDto)
  transportation?: TransportationDto[];

  @ApiProperty({ description: 'Total budget for the trip', required: false })
  @IsOptional()
  @IsNumber()
  totalBudget?: number;

  @ApiProperty({ description: 'Amount spent on the trip', required: false })
  @IsOptional()
  @IsNumber()
  spentAmount?: number;

  @ApiProperty({ description: 'Trip tags', type: [String], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiProperty({ description: 'Trip images', type: [String], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @ApiProperty({ description: 'Trip settings', type: TripSettingsDto, required: false })
  @IsOptional()
  @ValidateNested()
  @Type(() => TripSettingsDto)
  settings?: TripSettingsDto;
}
