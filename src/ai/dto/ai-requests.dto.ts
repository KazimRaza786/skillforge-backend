import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsArray, Min } from 'class-validator';

export class QuizRequestDto {
  @ApiProperty({ example: 'All staff must enable Multi-Factor Authentication (MFA) on corporate devices...', description: 'Policy text to generate questions from' })
  @IsString()
  policyText!: string;

  @ApiProperty({ example: 3, default: 3, required: false, description: 'Number of questions to draft' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  count?: number;
}

export class PathRequestDto {
  @ApiProperty({ example: 'Employee', description: 'The role of the employee' })
  @IsString()
  role!: string;

  @ApiProperty({ example: ['soc2'], default: [], required: false, description: 'Courses already completed by user' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  completedCourses?: string[];
}

export class GapRequestDto {
  @ApiProperty({ example: 'userId-uuid-xyz', description: 'The UUID of the user' })
  @IsString()
  userId!: string;
}
