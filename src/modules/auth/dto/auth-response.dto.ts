import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '@/types/common.types';

export class UserDto {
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
}

export class AuthResponseDto {
  @ApiProperty({ description: 'User information', type: UserDto })
  user!: UserDto;

  @ApiProperty({ description: 'JWT access token' })
  accessToken!: string;

  @ApiProperty({ description: 'JWT refresh token' })
  refreshToken!: string;
}
