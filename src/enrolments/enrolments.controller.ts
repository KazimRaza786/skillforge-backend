import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { EnrolmentsService } from './enrolments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('Enrolments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('enrolments')
export class EnrolmentsController {
  constructor(private enrolmentsService: EnrolmentsService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current employee enrolments' })
  @ApiResponse({ status: 200, description: 'User enrolments returned' })
  async findMyEnrolments(@Req() req: any) {
    return this.enrolmentsService.findUserEnrolments(req.user.id);
  }

  @Roles(Role.Manager)
  @Get('team')
  @ApiOperation({ summary: 'Get direct reports enrolments (Manager only)' })
  @ApiResponse({ status: 200, description: 'Direct reports enrolments returned' })
  async findTeamEnrolments(@Req() req: any) {
    return this.enrolmentsService.findTeamEnrolments(req.user.id);
  }
}
