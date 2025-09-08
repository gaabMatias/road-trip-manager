import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';

import { User, UserDocument } from '../schemas/user.schema';
import { BaseRepository } from '@/interfaces/base.interface';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';

@Injectable()
export class UsersRepository implements BaseRepository<User> {
  private readonly logger = new Logger(UsersRepository.name);

  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async findById(id: string): Promise<User | null> {
    this.logger.debug(`Finding user by ID: ${id}`);
    
    const user = await this.userModel.findById(id).exec();
    return user ? user.toObject() : null;
  }

  async findAll(filter?: Partial<User>): Promise<User[]> {
    this.logger.debug('Finding all users');
    
    const query = filter ? { ...filter } : {};
    const users = await this.userModel.find(query as FilterQuery<UserDocument>).exec();
    return users.map(user => user.toObject());
  }

  async create(createUserDto: CreateUserDto): Promise<User> {
    this.logger.debug(`Creating user with email: ${createUserDto.email}`);
    
    const user = new this.userModel(createUserDto);
    const savedUser = await user.save();
    return savedUser.toObject();
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User | null> {
    this.logger.debug(`Updating user with ID: ${id}`);
    
    const user = await this.userModel
      .findByIdAndUpdate(id, updateUserDto, { new: true })
      .exec();
    
    return user ? user.toObject() : null;
  }

  async delete(id: string): Promise<boolean> {
    this.logger.debug(`Deleting user with ID: ${id}`);
    
    const result = await this.userModel.findByIdAndDelete(id).exec();
    return !!result;
  }

  async exists(id: string): Promise<boolean> {
    this.logger.debug(`Checking if user exists with ID: ${id}`);
    
    const count = await this.userModel.countDocuments({ _id: id }).exec();
    return count > 0;
  }

  async findByEmail(email: string): Promise<User | null> {
    this.logger.debug(`Finding user by email: ${email}`);
    
    const user = await this.userModel.findOne({ email }).exec();
    return user ? user.toObject() : null;
  }

  async findByEmailAndSelectPassword(email: string): Promise<User | null> {
    this.logger.debug(`Finding user by email with password: ${email}`);
    
    const user = await this.userModel
      .findOne({ email })
      .select('+password')
      .exec();
    
    return user ? user.toObject() : null;
  }
}
