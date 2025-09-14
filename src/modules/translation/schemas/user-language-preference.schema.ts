import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type UserLanguagePreferenceDocument = UserLanguagePreference & Document & {
  id: string;
};

@Schema({ timestamps: true })
export class UserLanguagePreference extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId!: Types.ObjectId;

  @Prop({ required: true })
  primaryLanguage!: string; // Primary language code

  @Prop({ type: [String], default: [] })
  secondaryLanguages!: string[]; // Secondary languages in order of preference

  @Prop({ required: true })
  region!: string; // User's region (e.g., 'US', 'BR', 'PT')

  @Prop()
  timezone?: string; // User's timezone

  @Prop({ type: Object })
  preferences!: {
    dateFormat?: string;
    timeFormat?: string;
    numberFormat?: string;
    currency?: string;
    firstDayOfWeek?: number; // 0 = Sunday, 1 = Monday
    temperatureUnit?: 'celsius' | 'fahrenheit';
    distanceUnit?: 'metric' | 'imperial';
  };

  @Prop({ default: false })
  autoDetectLanguage!: boolean;

  @Prop({ default: false })
  fallbackToDefault!: boolean;

  @Prop({ type: Object })
  metadata?: Record<string, any>;

  @Prop()
  lastUsedAt?: Date;

  @Prop({ default: 0 })
  usageCount!: number;
}

export const UserLanguagePreferenceSchema = SchemaFactory.createForClass(UserLanguagePreference);

// Indexes for better performance
UserLanguagePreferenceSchema.index({ userId: 1 }, { unique: true });
UserLanguagePreferenceSchema.index({ primaryLanguage: 1 });
UserLanguagePreferenceSchema.index({ region: 1 });
UserLanguagePreferenceSchema.index({ lastUsedAt: -1 });
