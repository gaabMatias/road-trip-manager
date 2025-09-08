import { ApiProperty } from '@nestjs/swagger';
import { TripStatus } from '@/types/common.types';

export class DestinationResponseDto {
  @ApiProperty({ description: 'Destination name' })
  name!: string;

  @ApiProperty({ description: 'Destination address' })
  address!: string;

  @ApiProperty({ description: 'Destination coordinates' })
  coordinates!: {
    lat: number;
    lng: number;
  };

  @ApiProperty({ description: 'Start date for this destination' })
  startDate!: Date;

  @ApiProperty({ description: 'End date for this destination' })
  endDate!: Date;

  @ApiProperty({ description: 'Notes for this destination', required: false })
  notes?: string;
}

export class ActivityResponseDto {
  @ApiProperty({ description: 'Activity name' })
  name!: string;

  @ApiProperty({ description: 'Activity description', required: false })
  description?: string;

  @ApiProperty({ description: 'Activity date' })
  date!: Date;

  @ApiProperty({ description: 'Activity location' })
  location!: string;

  @ApiProperty({ description: 'Activity cost', required: false })
  cost?: number;

  @ApiProperty({ description: 'Activity notes', required: false })
  notes?: string;
}

export class AccommodationResponseDto {
  @ApiProperty({ description: 'Accommodation name' })
  name!: string;

  @ApiProperty({ description: 'Accommodation address' })
  address!: string;

  @ApiProperty({ description: 'Check-in date' })
  checkIn!: Date;

  @ApiProperty({ description: 'Check-out date' })
  checkOut!: Date;

  @ApiProperty({ description: 'Accommodation cost', required: false })
  cost?: number;

  @ApiProperty({ description: 'Booking reference', required: false })
  bookingReference?: string;

  @ApiProperty({ description: 'Accommodation notes', required: false })
  notes?: string;
}

export class TransportationResponseDto {
  @ApiProperty({ description: 'Transportation type' })
  type!: string;

  @ApiProperty({ description: 'Departure location' })
  from!: string;

  @ApiProperty({ description: 'Arrival location' })
  to!: string;

  @ApiProperty({ description: 'Departure date and time' })
  departure!: Date;

  @ApiProperty({ description: 'Arrival date and time' })
  arrival!: Date;

  @ApiProperty({ description: 'Transportation cost', required: false })
  cost?: number;

  @ApiProperty({ description: 'Booking reference', required: false })
  bookingReference?: string;

  @ApiProperty({ description: 'Transportation notes', required: false })
  notes?: string;
}

export class TripSettingsResponseDto {
  @ApiProperty({ description: 'Whether trip is public' })
  isPublic!: boolean;

  @ApiProperty({ description: 'Whether comments are allowed' })
  allowComments!: boolean;

  @ApiProperty({ description: 'Whether sharing is allowed' })
  allowSharing!: boolean;
}

export class TripResponseDto {
  @ApiProperty({ description: 'Trip ID' })
  id!: string;

  @ApiProperty({ description: 'Trip title' })
  title!: string;

  @ApiProperty({ description: 'Trip description', required: false })
  description?: string;

  @ApiProperty({ description: 'Trip start date' })
  startDate!: Date;

  @ApiProperty({ description: 'Trip end date' })
  endDate!: Date;

  @ApiProperty({ description: 'Trip status', enum: TripStatus })
  status!: TripStatus;

  @ApiProperty({ description: 'User ID who owns the trip' })
  userId!: string;

  @ApiProperty({ description: 'Trip destinations', type: [DestinationResponseDto] })
  destinations!: DestinationResponseDto[];

  @ApiProperty({ description: 'Trip activities', type: [ActivityResponseDto] })
  activities!: ActivityResponseDto[];

  @ApiProperty({ description: 'Trip accommodations', type: [AccommodationResponseDto] })
  accommodations!: AccommodationResponseDto[];

  @ApiProperty({ description: 'Trip transportation', type: [TransportationResponseDto] })
  transportation!: TransportationResponseDto[];

  @ApiProperty({ description: 'Total budget for the trip' })
  totalBudget!: number;

  @ApiProperty({ description: 'Amount spent on the trip' })
  spentAmount!: number;

  @ApiProperty({ description: 'Trip tags' })
  tags!: string[];

  @ApiProperty({ description: 'Trip images' })
  images!: string[];

  @ApiProperty({ description: 'Trip settings', type: TripSettingsResponseDto })
  settings!: TripSettingsResponseDto;
}
