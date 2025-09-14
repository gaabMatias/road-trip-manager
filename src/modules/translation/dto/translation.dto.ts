import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsObject, IsBoolean, IsArray, IsEnum, IsNumber } from 'class-validator';
import { TranslationStatus } from '../schemas/translation.schema';

export class CreateTranslationDto {
  @ApiProperty()
  @IsString()
  key!: string;

  @ApiProperty()
  @IsString()
  namespace!: string;

  @ApiProperty()
  @IsString()
  language!: string;

  @ApiProperty()
  @IsString()
  value!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  variables?: Record<string, any>;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  context?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  version?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isPlural?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  pluralForms?: Record<string, string>;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isHtml?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  createdBy?: string;
}

export class UpdateTranslationDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  value?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  variables?: Record<string, any>;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  context?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsEnum(TranslationStatus)
  status?: TranslationStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isPlural?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  pluralForms?: Record<string, string>;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isHtml?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  updatedBy?: string;
}

export class TranslationResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  key!: string;

  @ApiProperty()
  namespace!: string;

  @ApiProperty()
  language!: string;

  @ApiProperty()
  value!: string;

  @ApiProperty({ required: false })
  description?: string;

  @ApiProperty({ enum: TranslationStatus })
  status!: TranslationStatus;

  @ApiProperty({ required: false })
  variables?: Record<string, any>;

  @ApiProperty({ required: false })
  context?: string;

  @ApiProperty({ required: false })
  category?: string;

  @ApiProperty({ required: false })
  version?: string;

  @ApiProperty()
  isPlural!: boolean;

  @ApiProperty({ required: false })
  pluralForms?: Record<string, string>;

  @ApiProperty()
  isHtml!: boolean;

  @ApiProperty({ required: false })
  tags?: string[];

  @ApiProperty()
  usageCount!: number;

  @ApiProperty({ required: false })
  lastUsedAt?: Date;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
