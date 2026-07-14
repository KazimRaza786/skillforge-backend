import { ApiProperty } from '@nestjs/swagger';

export class CreateCourseDto {
  @ApiProperty({ example: 'SOC2 Cybersecurity Training', description: 'The title of the course' })
  title!: string;

  @ApiProperty({ example: 'Core compliance training for all engineers.', description: 'Detail description' })
  description!: string;

  @ApiProperty({ example: true, default: false, description: 'Is the course mandatory' })
  isMandatory?: boolean;

  @ApiProperty({ example: '2026-07-30T00:00:00Z', description: 'Expiry deadline date string' })
  deadline!: string;
}
