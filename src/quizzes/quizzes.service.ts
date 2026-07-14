import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { SubmitQuizDto } from './dto/submit-quiz.dto';
import { CertificateIssuedEvent } from '../certificates/events/certificate-issued.event';
import { EnrolmentStatus } from '@prisma/client';

@Injectable()
export class QuizzesService {
  constructor(
    private prisma: PrismaService,
    private eventEmitter: EventEmitter2
  ) {}

  async submitQuiz(userId: string, submitQuizDto: SubmitQuizDto) {
    const { enrolmentId, answers } = submitQuizDto;

    // Fetch Enrolment
    const enrolment = await this.prisma.enrolment.findUnique({
      where: { id: enrolmentId },
      include: {
        user: true,
        course: {
          include: {
            quiz: {
              include: {
                questions: true,
              },
            },
          },
        },
      },
    });

    if (!enrolment) {
      throw new NotFoundException(`Enrolment with ID ${enrolmentId} not found`);
    }

    if (enrolment.userId !== userId) {
      throw new BadRequestException('This enrolment record does not belong to the active user');
    }

    const quiz = enrolment.course.quiz;
    if (!quiz) {
      throw new BadRequestException('This course does not have an active compliance quiz evaluation');
    }

    const questions = quiz.questions;
    let score = 0;
    const total = questions.length;

    if (total === 0) {
      throw new BadRequestException('Quiz contains no questions for evaluation');
    }

    // Evaluate answers
    questions.forEach((question) => {
      const userAnswer = (answers[question.id] || '').trim().toLowerCase();
      const correctAnswer = (question.correctAnswer || '').trim().toLowerCase();
      if (userAnswer === correctAnswer) {
        score++;
      }
    });

    const percentage = Math.round((score / total) * 100);
    const passed = percentage >= quiz.passingScore;

    // Update Enrolment status
    await this.prisma.enrolment.update({
      where: { id: enrolmentId },
      data: {
        score: percentage,
        progress: passed ? 100 : enrolment.progress,
        status: passed ? EnrolmentStatus.Completed : EnrolmentStatus.Failed,
        completedAt: passed ? new Date() : undefined,
      },
    });

    // Fire Event-driven Certificate trigger if passed
    if (passed) {
      const event = new CertificateIssuedEvent(
        enrolment.userId,
        enrolment.courseId,
        enrolment.id,
        enrolment.user.name,
        enrolment.course.title,
        enrolment.user.teamId
      );
      this.eventEmitter.emit('certificate.issued', event);
    }

    return {
      score,
      total,
      percentage,
      passed,
    };
  }
}
