import { ApiProperty } from '@nestjs/swagger';

export class SubmitQuizDto {
  @ApiProperty({ example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', description: 'The UUID of the active enrolment session' })
  enrolmentId!: string;

  @ApiProperty({
    example: { 'q1-uuid': 'Option A', 'q2-uuid': 'incident response plan' },
    description: 'Map of question UUID to user answered text/option selection',
  })
  answers!: Record<string, string>;
}
