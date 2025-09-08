import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

import { TripsService } from '../services/trips.service';
import { CreateTripDto } from '../dto/create-trip.dto';
import { UpdateTripDto } from '../dto/update-trip.dto';
import { TripResponseDto } from '../dto/trip-response.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@ApiTags('Trips')
@Controller('trips')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TripsController {
  constructor(private readonly tripsService: TripsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new trip' })
  @ApiResponse({
    status: 201,
    description: 'Trip created successfully',
    type: TripResponseDto,
  })
  async create(@Body() createTripDto: CreateTripDto, @Request() req: any): Promise<TripResponseDto> {
    return this.tripsService.create(createTripDto, req.user.sub);
  }

  @Get()
  @ApiOperation({ summary: 'Get all trips for the current user' })
  @ApiResponse({
    status: 200,
    description: 'Trips retrieved successfully',
    type: [TripResponseDto],
  })
  async findAll(@Request() req: any, @Query() query: any): Promise<TripResponseDto[]> {
    return this.tripsService.findAll(req.user.sub, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get trip by ID' })
  @ApiResponse({
    status: 200,
    description: 'Trip retrieved successfully',
    type: TripResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Trip not found' })
  async findOne(@Param('id') id: string, @Request() req: any): Promise<TripResponseDto> {
    return this.tripsService.findOne(id, req.user.sub);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update trip' })
  @ApiResponse({
    status: 200,
    description: 'Trip updated successfully',
    type: TripResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Trip not found' })
  async update(
    @Param('id') id: string,
    @Body() updateTripDto: UpdateTripDto,
    @Request() req: any,
  ): Promise<TripResponseDto> {
    return this.tripsService.update(id, updateTripDto, req.user.sub);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete trip' })
  @ApiResponse({ status: 200, description: 'Trip deleted successfully' })
  @ApiResponse({ status: 404, description: 'Trip not found' })
  async remove(@Param('id') id: string, @Request() req: any): Promise<void> {
    return this.tripsService.remove(id, req.user.sub);
  }
}