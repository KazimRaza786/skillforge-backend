import { Injectable, NotFoundException } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { PrismaService } from '../prisma/prisma.service';
import { CertificateIssuedEvent } from './events/certificate-issued.event';

@Injectable()
export class CertificatesService {
  constructor(private prisma: PrismaService) {}

  @OnEvent('certificate.issued')
  async handleCertificateIssued(event: CertificateIssuedEvent) {
    const verificationCode = `SF-${event.courseId.substring(0, 4)}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    // Create certificate record
    const cert = await this.prisma.certificate.create({
      data: {
        userId: event.userId,
        courseId: event.courseId,
        enrolmentId: event.enrolmentId,
        verificationCode,
      },
    });

    // Update enrolment with certificate pointer
    await this.prisma.enrolment.update({
      where: { id: event.enrolmentId },
      data: { certificateId: cert.id },
    });

    return cert;
  }

  async verifyCertificate(code: string) {
    const cert = await this.prisma.certificate.findUnique({
      where: { verificationCode: code },
      include: {
        user: { select: { name: true, email: true } },
        course: { select: { title: true, isMandatory: true } },
      },
    });

    if (!cert) {
      throw new NotFoundException(`Certificate with verification code ${code} not found`);
    }

    return {
      valid: true,
      verificationCode: cert.verificationCode,
      issuedTo: cert.user.name,
      email: cert.user.email,
      courseTitle: cert.course.title,
      isMandatory: cert.course.isMandatory,
      issuedAt: cert.createdAt,
    };
  }

  async findUserCertificates(userId: string) {
    return this.prisma.certificate.findMany({
      where: { userId },
      include: {
        course: true,
      },
    });
  }
}
