import { ApiProperty } from '@nestjs/swagger';

export class RefreshDto {
  @ApiProperty({ description: 'The active JSON Web Token refresh token string' })
  refreshToken!: string;
}
