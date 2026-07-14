import { Controller, Get, Param, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { CertificatesService } from './certificates.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Certificates')
@Controller('certificates')
export class CertificatesController {
  constructor(private certificatesService: CertificatesService) {}

  @Get('verify/:code')
  @ApiOperation({ summary: 'Publicly verify a compliance certificate using verification code' })
  @ApiParam({ name: 'code', description: 'Unique certificate verification code' })
  @ApiResponse({ status: 200, description: 'Certificate is valid, details returned' })
  @ApiResponse({ status: 404, description: 'Certificate code invalid' })
  async verify(@Param('code') code: string) {
    return this.certificatesService.verifyCertificate(code);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('me')
  @ApiOperation({ summary: 'Retrieve current user issued certificates' })
  @ApiResponse({ status: 200, description: 'Certificates list returned' })
  async findMyCertificates(@Req() req: any) {
    return this.certificatesService.findUserCertificates(req.user.id);
  }
}
