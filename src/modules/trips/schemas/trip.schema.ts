import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { TripStatus } from '@/types/common.types';

export type TripDocument = Trip & Document & {
  id: string;
};

@Schema({ timestamps: true })
export class Trip extends Document {
  @Prop({ required: true })
  title!: string;

  @Prop()
  description?: string;

  @Prop({ required: true })
  startDate!: Date;

  @Prop({ required: true })
  endDate!: Date;

  @Prop({ default: 'draft' })
  status!: TripStatus;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId!: Types.ObjectId;

  @Prop({ type: [Object] })
  destinations!: Array<{
    name: string;
    address: string;
    coordinates: {
      lat: number;
      lng: number;
    };
    startDate: Date;
    endDate: Date;
    notes?: string;
  }>;

  @Prop({ type: [Object] })
  activities!: Array<{
    name: string;
    description?: string;
    date: Date;
    location: string;
    cost?: number;
    notes?: string;
  }>;

  @Prop({ type: [Object] })
  accommodations!: Array<{
    name: string;
    address: string;
    checkIn: Date;
    checkOut: Date;
    cost?: number;
    bookingReference?: string;
    notes?: string;
  }>;

  @Prop({ type: [Object] })
  transportation!: Array<{
    type: string;
    from: string;
    to: string;
    departure: Date;
    arrival: Date;
    cost?: number;
    bookingReference?: string;
    notes?: string;
  }>;

  @Prop({ default: 0 })
  totalBudget!: number;

  @Prop({ default: 0 })
  spentAmount!: number;

  @Prop({ type: [String] })
  tags!: string[];

  @Prop({ type: [String] })
  images!: string[];

  @Prop({ type: Object })
  settings!: {
    isPublic: boolean;
    allowComments: boolean;
    allowSharing: boolean;
  };
}

export const TripSchema = SchemaFactory.createForClass(Trip);
