import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean, IsArray, IsObject } from 'class-validator';

export class SetUserLanguageDto {
  @ApiProperty()
  @IsString()
  userId!: string;

  @ApiProperty()
  @IsString()
  language!: string;

  @ApiProperty()
  @IsString()
  region!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  timezone?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  preferences?: {
    dateFormat?: string;
    timeFormat?: string;
    numberFormat?: string;
    currency?: string;
    firstDayOfWeek?: number;
    temperatureUnit?: 'celsius' | 'fahrenheit';
    distanceUnit?: 'metric' | 'imperial';
  };

  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  secondaryLanguages?: string[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  autoDetectLanguage?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  fallbackToDefault?: boolean;
}

export class UserLanguagePreferenceResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  userId!: string;

  @ApiProperty()
  primaryLanguage!: string;

  @ApiProperty()
  secondaryLanguages!: string[];

  @ApiProperty()
  region!: string;

  @ApiProperty({ required: false })
  timezone?: string;

  @ApiProperty()
  preferences!: {
    dateFormat?: string;
    timeFormat?: string;
    numberFormat?: string;
    currency?: string;
    firstDayOfWeek?: number;
    temperatureUnit?: 'celsius' | 'fahrenheit';
    distanceUnit?: 'metric' | 'imperial';
  };

  @ApiProperty()
  autoDetectLanguage!: boolean;

  @ApiProperty()
  fallbackToDefault!: boolean;

  @ApiProperty({ required: false })
  lastUsedAt?: Date;

  @ApiProperty()
  usageCount!: number;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
