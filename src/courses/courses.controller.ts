import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Body, 
  Param, 
  UseGuards, 
  Req,
  HttpCode,
  HttpStatus
} from '@nestjs/common';
import { 
  ApiTags, 
  ApiOperation, 
  ApiResponse, 
  ApiBearerAuth,
  ApiParam
} from '@nestjs/swagger';
import { CoursesService } from './courses.service';
import { EnrolmentsService } from '../enrolments/enrolments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { CertificateIssuedEvent } from '../certificates/events/certificate-issued.event';

@ApiTags('Courses')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('courses')
export class CoursesController {
  constructor(
    private coursesService: CoursesService,
    private enrolmentsService: EnrolmentsService,
    private eventEmitter: EventEmitter2
  ) {}

  @Roles(Role.ContentAdmin)
  @Post()
  @ApiOperation({ summary: 'Create a new compliance course' })
  @ApiResponse({ status: 201, description: 'Course successfully created' })
  async create(@Body() createCourseDto: CreateCourseDto) {
    return this.coursesService.create(createCourseDto);
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all compliance courses' })
  @ApiResponse({ status: 200, description: 'List of all courses returned' })
  async findAll() {
    return this.coursesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get course details by ID' })
  @ApiParam({ name: 'id', description: 'Course UUID' })
  @ApiResponse({ status: 200, description: 'Course details returned' })
  @ApiResponse({ status: 404, description: 'Course not found' })
  async findOne(@Param('id') id: string) {
    return this.coursesService.findOne(id);
  }

  @Roles(Role.ContentAdmin)
  @Put(':id')
  @ApiOperation({ summary: 'Update course details by ID' })
  @ApiParam({ name: 'id', description: 'Course UUID' })
  @ApiResponse({ status: 200, description: 'Course successfully updated' })
  async update(@Param('id') id: string, @Body() updateCourseDto: UpdateCourseDto) {
    return this.coursesService.update(id, updateCourseDto);
  }

  @Roles(Role.ContentAdmin)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a course by ID' })
  @ApiParam({ name: 'id', description: 'Course UUID' })
  @ApiResponse({ status: 204, description: 'Course successfully deleted' })
  async remove(@Param('id') id: string) {
    return this.coursesService.remove(id);
  }

  @Roles(Role.Employee)
  @Post(':id/enrol')
  @ApiOperation({ summary: 'Self-enrol an employee into a course' })
  @ApiParam({ name: 'id', description: 'Course UUID' })
  @ApiResponse({ status: 201, description: 'Self-enrolment successful' })
  @ApiResponse({ status: 409, description: 'Already enrolled' })
  async enrolSelf(@Param('id') id: string, @Req() req: any) {
    return this.enrolmentsService.enrolSelf(req.user.id, id);
  }

  @Roles(Role.Manager)
  @Post(':id/enrol-team')
  @ApiOperation({ summary: 'Enrol entire manager team into a course' })
  @ApiParam({ name: 'id', description: 'Course UUID' })
  @ApiResponse({ status: 201, description: 'Team enrolments processed' })
  @ApiResponse({ status: 403, description: 'Manager has no team' })
  async enrolTeam(@Param('id') id: string, @Req() req: any) {
    return this.enrolmentsService.enrolTeam(req.user.id, id);
  }

  @Post('test/emit-certificate')
  @ApiOperation({ summary: 'Emit a dummy certificate issued event for real-time WebSocket telemetry testing' })
  async emitCertificate(@Body() body: any) {
    const event = new CertificateIssuedEvent(
      body.userId || 'user-uuid-123',
      body.courseId || 'soc2',
      body.enrolmentId || 'enrol-uuid-456',
      body.employeeName || body.employeeName || 'Sarah Jenkins',
      body.courseTitle || 'SOC2 Cybersecurity Training',
      body.teamId || 'team-uuid-789'
    );
    this.eventEmitter.emit('certificate.issued', event);
    return { success: true, message: 'Dummy certificate.issued event dispatched' };
  }
}
