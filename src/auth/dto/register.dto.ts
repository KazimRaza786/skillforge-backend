import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { IsEmail, IsString, IsEnum, IsOptional, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'alex@nexara.com', description: 'User corporate email' })
  @IsEmail({}, { message: 'Please enter a valid email address' })
  email!: string;

  @ApiProperty({ example: 'Alex Johnson', description: 'The display name of the employee user' })
  @IsString()
  name!: string;

  @ApiProperty({ example: 'Password123!', description: 'Password credentials' })
  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  password!: string;

  @ApiProperty({ enum: Role, default: Role.Employee, description: 'The organizational role of the user' })
  @IsOptional()
  @IsEnum(Role, { message: 'Role must be one of: Employee, Manager, ContentAdmin, HRAdmin' })
  role?: Role;

  @ApiProperty({ required: false, description: 'Relational Team UUID identifier if joining an active team' })
  @IsOptional()
  @IsString()
  teamId?: string;
}
