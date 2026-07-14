import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EnrolmentStatus } from '@prisma/client';

@Injectable()
export class EnrolmentsService {
  constructor(private prisma: PrismaService) {}

  async enrolSelf(userId: string, courseId: string) {
    // Verify course exists
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });
    if (!course) {
      throw new NotFoundException(`Course with ID ${courseId} not found`);
    }

    // Check existing enrolment
    const existing = await this.prisma.enrolment.findFirst({
      where: { userId, courseId },
    });
    if (existing) {
      throw new ConflictException('Already enrolled in this course');
    }

    return this.prisma.enrolment.create({
      data: {
        userId,
        courseId,
        status: EnrolmentStatus.InProgress,
        progress: 0,
      },
    });
  }

  async enrolTeam(managerId: string, courseId: string) {
    // Get manager user to resolve team
    const manager = await this.prisma.user.findUnique({
      where: { id: managerId },
      select: { teamId: true },
    });

    if (!manager || !manager.teamId) {
      throw new ForbiddenException('User is not assigned to any team');
    }

    // Find all users in team
    const teamMembers = await this.prisma.user.findMany({
      where: { teamId: manager.teamId },
      select: { id: true },
    });

    if (teamMembers.length === 0) {
      return [];
    }

    const enrolmentPromises = teamMembers.map(async (member) => {
      // Check existing enrolment
      const existing = await this.prisma.enrolment.findFirst({
        where: { userId: member.id, courseId },
      });
      if (existing) {
        return existing;
      }
      return this.prisma.enrolment.create({
        data: {
          userId: member.id,
          courseId,
          status: EnrolmentStatus.InProgress,
          progress: 0,
        },
      });
    });

    return Promise.all(enrolmentPromises);
  }

  async updateProgress(id: string, progress: number, score?: number) {
    const enrolment = await this.prisma.enrolment.findUnique({ where: { id } });
    if (!enrolment) {
      throw new NotFoundException(`Enrolment with ID ${id} not found`);
    }

    const isCompleted = progress >= 100;
    return this.prisma.enrolment.update({
      where: { id },
      data: {
        progress,
        score: score !== undefined ? score : enrolment.score,
        status: isCompleted ? EnrolmentStatus.Completed : EnrolmentStatus.InProgress,
        completedAt: isCompleted ? new Date() : enrolment.completedAt,
      },
    });
  }

  async findUserEnrolments(userId: string) {
    return this.prisma.enrolment.findMany({
      where: { userId },
      include: {
        course: true,
      },
    });
  }

  async findTeamEnrolments(managerId: string) {
    const manager = await this.prisma.user.findUnique({
      where: { id: managerId },
      select: { teamId: true },
    });

    if (!manager || !manager.teamId) {
      return [];
    }

    return this.prisma.enrolment.findMany({
      where: {
        user: { teamId: manager.teamId },
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        course: { select: { id: true, title: true, isMandatory: true } },
      },
    });
  }
}
