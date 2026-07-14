import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';

@Injectable()
export class CoursesService {
  constructor(private prisma: PrismaService) {}

  async create(createCourseDto: CreateCourseDto) {
    return this.prisma.course.create({
      data: {
        title: createCourseDto.title,
        description: createCourseDto.description,
        isMandatory: createCourseDto.isMandatory ?? false,
        deadline: new Date(createCourseDto.deadline),
      },
    });
  }

  async findAll() {
    return this.prisma.course.findMany({
      include: {
        chapters: true,
      },
    });
  }

  async findOne(id: string) {
    const course = await this.prisma.course.findUnique({
      where: { id },
      include: {
        chapters: true,
        quiz: {
          include: {
            questions: true,
          },
        },
      },
    });

    if (!course) {
      throw new NotFoundException(`Course with ID ${id} not found`);
    }

    return course;
  }

  async update(id: string, updateCourseDto: UpdateCourseDto) {
    await this.findOne(id); // ensure exists
    return this.prisma.course.update({
      where: { id },
      data: {
        ...updateCourseDto,
        deadline: updateCourseDto.deadline ? new Date(updateCourseDto.deadline) : undefined,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id); // ensure exists
    return this.prisma.course.delete({
      where: { id },
    });
  }
}
