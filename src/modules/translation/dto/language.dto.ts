import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean, IsArray, IsEnum, IsNumber } from 'class-validator';
import { LanguageStatus } from '../schemas/language.schema';

export class CreateLanguageDto {
  @ApiProperty()
  @IsString()
  code!: string;

  @ApiProperty()
  @IsString()
  name!: string;

  @ApiProperty()
  @IsString()
  nativeName!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  region?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isRTL?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  dateFormat?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  timeFormat?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  numberFormat?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  flag?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateLanguageDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  nativeName?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  region?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isRTL?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  dateFormat?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  timeFormat?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  numberFormat?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  flag?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsEnum(LanguageStatus)
  status?: LanguageStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  supportedRegions?: string[];
}

export class LanguageResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  code!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  nativeName!: string;

  @ApiProperty({ required: false })
  region?: string;

  @ApiProperty()
  isRTL!: boolean;

  @ApiProperty({ required: false })
  currency?: string;

  @ApiProperty({ required: false })
  dateFormat?: string;

  @ApiProperty({ required: false })
  timeFormat?: string;

  @ApiProperty({ required: false })
  numberFormat?: string;

  @ApiProperty({ required: false })
  flag?: string;

  @ApiProperty()
  isDefault!: boolean;

  @ApiProperty()
  completionPercentage!: number;

  @ApiProperty()
  supportedRegions!: string[];

  @ApiProperty({ required: false })
  description?: string;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
