import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'alex@nexara.com', description: 'The corporate email address of the user' })
  @IsEmail({}, { message: 'Please enter a valid email address' })
  email!: string;

  @ApiProperty({ example: 'Password123!', description: 'The plain text user password credentials' })
  @IsString()
  password!: string;
}
