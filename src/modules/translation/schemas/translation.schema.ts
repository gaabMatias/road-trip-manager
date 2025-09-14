import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type TranslationDocument = Translation & Document & {
  id: string;
};

export enum TranslationStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PENDING = 'pending',
  REVIEW = 'review',
}

@Schema({ timestamps: true })
export class Translation extends Document {
  @Prop({ required: true })
  key!: string;

  @Prop({ required: true })
  namespace!: string;

  @Prop({ required: true })
  language!: string;

  @Prop({ required: true })
  value!: string;

  @Prop()
  description?: string;

  @Prop({ enum: TranslationStatus, default: TranslationStatus.ACTIVE })
  status!: TranslationStatus;

  @Prop({ type: Object })
  variables?: Record<string, any>;

  @Prop({ type: Object })
  metadata?: Record<string, any>;

  @Prop()
  context?: string;

  @Prop()
  category?: string;

  @Prop()
  version?: string;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  createdBy?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  updatedBy?: Types.ObjectId;

  @Prop()
  lastUsedAt?: Date;

  @Prop({ default: 0 })
  usageCount!: number;

  @Prop({ type: [String] })
  tags!: string[];

  @Prop({ default: false })
  isPlural!: boolean;

  @Prop({ type: Object })
  pluralForms?: Record<string, string>;

  @Prop({ default: false })
  isHtml!: boolean;

  @Prop()
  sourceFile?: string;

  @Prop()
  lineNumber?: number;
}

export const TranslationSchema = SchemaFactory.createForClass(Translation);

// Indexes for better performance
TranslationSchema.index({ key: 1, namespace: 1, language: 1 }, { unique: true });
TranslationSchema.index({ language: 1, status: 1 });
TranslationSchema.index({ namespace: 1, status: 1 });
TranslationSchema.index({ category: 1, status: 1 });
TranslationSchema.index({ tags: 1 });
TranslationSchema.index({ lastUsedAt: -1 });
TranslationSchema.index({ usageCount: -1 });
