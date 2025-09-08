import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '@/types/common.types';

export class UserResponseDto {
  @ApiProperty({ description: 'User ID' })
  id!: string;

  @ApiProperty({ description: 'User email address' })
  email!: string;

  @ApiProperty({ description: 'User first name' })
  firstName!: string;

  @ApiProperty({ description: 'User last name' })
  lastName!: string;

  @ApiProperty({ description: 'User role', enum: UserRole })
  role!: UserRole;

  @ApiProperty({ description: 'Whether user is active' })
  isActive!: boolean;

  @ApiProperty({ description: 'Whether email is verified' })
  isEmailVerified!: boolean;

  @ApiProperty({ description: 'Last login date', required: false })
  lastLoginAt?: Date;

  @ApiProperty({ description: 'Profile picture URL', required: false })
  profilePicture?: string;

  @ApiProperty({ description: 'User preferences', required: false })
  preferences?: Record<string, any>;

}
