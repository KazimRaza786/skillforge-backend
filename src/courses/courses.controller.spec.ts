import { Test, TestingModule } from '@nestjs/testing';
import { CoursesController } from './courses.controller';
import { CoursesService } from './courses.service';
import { EnrolmentsService } from '../enrolments/enrolments.service';
import { Role, EnrolmentStatus } from '@prisma/client';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';

describe('CoursesController', () => {
  let controller: CoursesController;
  let coursesService: CoursesService;
  let enrolmentsService: EnrolmentsService;

  const mockCourse = {
    id: 'course-uuid-1',
    title: 'SOC2 Compliance',
    description: 'Security protocols training',
    isMandatory: true,
    deadline: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockEnrolment = {
    id: 'enrolment-uuid-1',
    userId: 'user-uuid-1',
    courseId: 'course-uuid-1',
    status: EnrolmentStatus.Enrolled,
    progress: 0,
    score: null,
    certificateId: null,
    completedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockCoursesService = {
    create: jest.fn().mockImplementation((dto: CreateCourseDto) => Promise.resolve({ id: 'new-course-uuid', ...dto, createdAt: new Date(), updatedAt: new Date() })),
    findAll: jest.fn().mockResolvedValue([mockCourse]),
    findOne: jest.fn().mockImplementation((id: string) => Promise.resolve({ ...mockCourse, id })),
    update: jest.fn().mockImplementation((id: string, dto: UpdateCourseDto) => Promise.resolve({ ...mockCourse, id, ...dto })),
    remove: jest.fn().mockResolvedValue(mockCourse),
  };

  const mockEnrolmentsService = {
    enrolSelf: jest.fn().mockImplementation((userId: string, courseId: string) => Promise.resolve({ ...mockEnrolment, userId, courseId })),
    enrolTeam: jest.fn().mockImplementation((managerId: string, courseId: string) => Promise.resolve([{ ...mockEnrolment, userId: 'member-1', courseId }])),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CoursesController],
      providers: [
        {
          provide: CoursesService,
          useValue: mockCoursesService,
        },
        {
          provide: EnrolmentsService,
          useValue: mockEnrolmentsService,
        },
      ],
    }).compile();

    controller = module.get<CoursesController>(CoursesController);
    coursesService = module.get<CoursesService>(CoursesService);
    enrolmentsService = module.get<EnrolmentsService>(EnrolmentsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create()', () => {
    it('should invoke coursesService.create with arguments', async () => {
      const dto: CreateCourseDto = {
        title: 'New Compliance Course',
        description: 'Details',
        isMandatory: false,
        deadline: '2026-07-30T00:00:00Z',
      };
      const result = await controller.create(dto);
      expect(coursesService.create).toHaveBeenCalledWith(dto);
      expect(result).toHaveProperty('id');
      expect(result.title).toBe(dto.title);
    });
  });

  describe('findAll()', () => {
    it('should retrieve list of all courses', async () => {
      const result = await controller.findAll();
      expect(coursesService.findAll).toHaveBeenCalled();
      expect(Array.isArray(result)).toBe(true);
      expect(result[0].id).toBe(mockCourse.id);
    });
  });

  describe('findOne()', () => {
    it('should retrieve a course by UUID', async () => {
      const targetId = 'course-uuid-abc';
      const result = await controller.findOne(targetId);
      expect(coursesService.findOne).toHaveBeenCalledWith(targetId);
      expect(result.id).toBe(targetId);
    });
  });

  describe('update()', () => {
    it('should call coursesService.update and return payload', async () => {
      const targetId = 'course-uuid-edit';
      const dto: UpdateCourseDto = { title: 'Updated Title' };
      const result = await controller.update(targetId, dto);
      expect(coursesService.update).toHaveBeenCalledWith(targetId, dto);
      expect(result.title).toBe('Updated Title');
    });
  });

  describe('remove()', () => {
    it('should invoke course removal service', async () => {
      const targetId = 'course-uuid-delete';
      await controller.remove(targetId);
      expect(coursesService.remove).toHaveBeenCalledWith(targetId);
    });
  });

  describe('enrolSelf()', () => {
    it('should call enrolmentsService.enrolSelf using request user properties', async () => {
      const req = { user: { id: 'active-employee-uuid', role: Role.Employee } };
      const courseId = 'course-uuid-1';
      const result = await controller.enrolSelf(courseId, req);
      expect(enrolmentsService.enrolSelf).toHaveBeenCalledWith(req.user.id, courseId);
      expect(result.userId).toBe(req.user.id);
      expect(result.courseId).toBe(courseId);
    });
  });

  describe('enrolTeam()', () => {
    it('should invoke team assignment logic for managers', async () => {
      const req = { user: { id: 'active-manager-uuid', role: Role.Manager } };
      const courseId = 'course-uuid-1';
      const result = await controller.enrolTeam(courseId, req);
      expect(enrolmentsService.enrolTeam).toHaveBeenCalledWith(req.user.id, courseId);
      expect(result[0].courseId).toBe(courseId);
    });
  });
});
