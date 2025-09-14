import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type LanguageDocument = Language & Document & {
  id: string;
};

export enum LanguageStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  BETA = 'beta',
  DEPRECATED = 'deprecated',
}

@Schema({ timestamps: true })
export class Language extends Document {
  @Prop({ required: true })
  code!: string; // ISO 639-1 code (e.g., 'en', 'pt', 'es')

  @Prop({ required: true })
  name!: string; // English name (e.g., 'English', 'Portuguese')

  @Prop({ required: true })
  nativeName!: string; // Native name (e.g., 'English', 'Português')

  @Prop()
  region?: string; // Region code (e.g., 'US', 'BR', 'PT')

  @Prop({ enum: LanguageStatus, default: LanguageStatus.ACTIVE })
  status!: LanguageStatus;

  @Prop({ default: false })
  isDefault!: boolean;

  @Prop({ default: false })
  isRTL!: boolean; // Right-to-left language

  @Prop()
  currency?: string; // Default currency code (e.g., 'USD', 'BRL')

  @Prop()
  dateFormat?: string; // Default date format

  @Prop()
  timeFormat?: string; // Default time format

  @Prop()
  numberFormat?: string; // Default number format

  @Prop({ type: Object })
  pluralRules?: Record<string, any>; // Pluralization rules

  @Prop({ type: Object })
  metadata?: Record<string, any>;

  @Prop({ default: 0 })
  translationCount!: number;

  @Prop({ default: 0 })
  completionPercentage!: number;

  @Prop()
  lastUpdated?: Date;

  @Prop()
  version?: string;

  @Prop({ type: [String] })
  supportedRegions!: string[];

  @Prop()
  flag?: string; // Flag emoji or URL

  @Prop()
  description?: string;
}

export const LanguageSchema = SchemaFactory.createForClass(Language);

// Indexes for better performance
LanguageSchema.index({ code: 1 }, { unique: true });
LanguageSchema.index({ status: 1 });
LanguageSchema.index({ isDefault: 1 });
LanguageSchema.index({ region: 1 });
