import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('[Seed] Cleaning existing data...');
  // Delete in reverse dependency order
  await prisma.certificate.deleteMany({});
  await prisma.enrolment.deleteMany({});
  await prisma.question.deleteMany({});
  await prisma.quiz.deleteMany({});
  await prisma.chapter.deleteMany({});
  await prisma.course.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.team.deleteMany({});
  await prisma.department.deleteMany({});
  await prisma.company.deleteMany({});

  console.log('[Seed] Inserting Company, Department, and Team...');
  const company = await prisma.company.create({
    data: { name: 'Nexara Group' },
  });

  const department = await prisma.department.create({
    data: {
      companyId: company.id,
      name: 'Engineering Department',
    },
  });

  const team = await prisma.team.create({
    data: {
      departmentId: department.id,
      name: 'Core Infrastructure Team',
    },
  });

  console.log(`[Seed] Created Team ID: ${team.id} (Share this with mock signups!)`);

  console.log('[Seed] Inserting 5 compliance courses with strict UUID primary keys...');

  // 1. SOC2
  const courseSoc2 = await prisma.course.create({
    data: {
      id: 'e06cbe19-86f7-418f-a9cb-b2df6422b82f',
      title: 'SOC2 Cybersecurity & Data Protection Compliance',
      description: 'Understand critical protocols for protecting client data and maintaining system integrity in compliance with SOC2 standards.',
      isMandatory: true,
      deadline: new Date('2026-07-20T00:00:00Z'),
    },
  });

  await prisma.chapter.createMany({
    data: [
      { courseId: courseSoc2.id, title: 'SOC2 Trust Services Criteria & Security Overview', duration: '5:40', type: 'video', contentUrl: 'https://nexara.secure.server/stream/soc2-1', sortOrder: 1 },
      { courseId: courseSoc2.id, title: 'Asset Management & Vulnerability Assessments', duration: '8 mins read', type: 'pdf', contentUrl: 'https://nexara.secure.server/docs/soc2-2.pdf', sortOrder: 2 },
      { courseId: courseSoc2.id, title: 'Incident Response & Threat Monitoring Protocols', duration: '6:15', type: 'video', contentUrl: 'https://nexara.secure.server/stream/soc2-3', sortOrder: 3 },
    ],
  });

  const quizSoc2 = await prisma.quiz.create({
    data: {
      courseId: courseSoc2.id,
      title: 'SOC2 Compliance Certification Quiz',
      timeLimitSeconds: 120,
      passingScore: 70,
    },
  });

  await prisma.question.createMany({
    data: [
      { quizId: quizSoc2.id, type: 'multiple-choice', text: 'Which of the following is NOT one of the five SOC2 Trust Services Criteria?', options: ['Security', 'Availability', 'Profitability', 'Confidentiality'], correctAnswer: 'Profitability', sortOrder: 1 },
      { quizId: quizSoc2.id, type: 'multiple-choice', text: 'Under SOC2 Type II audit guidelines, control performance is monitored and checked over what duration?', options: ['At a single point in time', 'Over a specified period (usually 3-12 months)', 'Only during holidays', 'Weekly'], correctAnswer: 'Over a specified period (usually 3-12 months)', sortOrder: 2 },
      { quizId: quizSoc2.id, type: 'short-answer', text: 'Briefly explain the role of an Incident Response Plan (IRP) in mitigating data breach compliance issues.', options: [], correctAnswer: 'secondary validation layer', sortOrder: 3 },
    ],
  });

  // 2. Anti-Bribery
  const courseAntiBribery = await prisma.course.create({
    data: {
      id: 'b78ad0f3-23a5-48b0-a548-d36c2e391a82',
      title: 'Anti-Bribery & Corruption Conduct Policy',
      description: 'Learn the strict ethical standards, legal guidelines, and procedures for preventing and reporting bribery or corruption.',
      isMandatory: true,
      deadline: new Date('2026-07-30T00:00:00Z'),
    },
  });

  await prisma.chapter.createMany({
    data: [
      { courseId: courseAntiBribery.id, title: 'Understanding Bribery Laws & Regulatory Frameworks', duration: '4:30', type: 'video', contentUrl: 'https://nexara.secure.server/stream/ab-1', sortOrder: 1 },
      { courseId: courseAntiBribery.id, title: 'Conflict of Interest Disclosure Procedures', duration: '6 mins read', type: 'pdf', contentUrl: 'https://nexara.secure.server/docs/ab-2.pdf', sortOrder: 2 },
    ],
  });

  const quizAntiBribery = await prisma.quiz.create({
    data: {
      courseId: courseAntiBribery.id,
      title: 'Anti-Bribery & Corruption Conduct Quiz',
      timeLimitSeconds: 180,
      passingScore: 70,
    },
  });

  await prisma.question.createMany({
    data: [
      { quizId: quizAntiBribery.id, type: 'multiple-choice', text: 'Which laws govern corporate briberies internationally?', options: ['US FCPA & UK Bribery Act', 'Geneva Protocol', 'ISO 9001 Standard', 'General Data Protection Regulation'], correctAnswer: 'US FCPA & UK Bribery Act', sortOrder: 1 },
      { quizId: quizAntiBribery.id, type: 'short-answer', text: 'What should an employee do if they receive a high-value corporate gift from a prospective client during an active bid?', options: [], correctAnswer: 'disclose to compliance board', sortOrder: 2 },
    ],
  });

  // 3. HIPAA
  const courseHipaa = await prisma.course.create({
    data: {
      id: '7b539ef4-d8bc-4674-98eb-62a229a1b183',
      title: 'HIPAA Information Security & Privacy Regulations',
      description: 'A comprehensive review of HIPAA regulations concerning health information access, management, and secure transmission.',
      isMandatory: false,
      deadline: new Date('2026-08-15T00:00:00Z'),
    },
  });

  await prisma.chapter.createMany({
    data: [
      { courseId: courseHipaa.id, title: 'HIPAA Privacy Rule vs Security Rule Standards', duration: '6:10', type: 'video', contentUrl: 'https://nexara.secure.server/stream/hp-1', sortOrder: 1 },
      { courseId: courseHipaa.id, title: 'Protected Health Information (PHI) Handling', duration: '5 mins read', type: 'pdf', contentUrl: 'https://nexara.secure.server/docs/hp-2.pdf', sortOrder: 2 },
    ],
  });

  const quizHipaa = await prisma.quiz.create({
    data: {
      courseId: courseHipaa.id,
      title: 'HIPAA Information Security & Privacy Quiz',
      timeLimitSeconds: 240,
      passingScore: 70,
    },
  });

  await prisma.question.createMany({
    data: [
      { quizId: quizHipaa.id, type: 'multiple-choice', text: 'What does PHI stand for under HIPAA guidelines?', options: ['Private Healthcare Insurance', 'Protected Health Information', 'Public Health Initiative', 'Primary Health Indicator'], correctAnswer: 'Protected Health Information', sortOrder: 1 },
      { quizId: quizHipaa.id, type: 'short-answer', text: 'Describe one key measure to secure PHI records stored on mobile tablets/laptops.', options: [], correctAnswer: 'device encryption', sortOrder: 2 },
    ],
  });

  // 4. PCI-DSS
  const coursePci = await prisma.course.create({
    data: {
      id: 'dcfb73ba-1736-47b2-a4f6-ef792a106be4',
      title: 'PCI-DSS Payment Card Data Protection Standards',
      description: 'Understand regulatory cardholder data security protocols required for handling credit card information securely.',
      isMandatory: false,
      deadline: new Date('2026-09-01T00:00:00Z'),
    },
  });

  await prisma.chapter.createMany({
    data: [
      { courseId: coursePci.id, title: 'Understanding PCI-DSS Requirements & Cardholder Data Environments', duration: '7:15', type: 'video', contentUrl: 'https://nexara.secure.server/stream/pci-1', sortOrder: 1 },
      { courseId: coursePci.id, title: 'Data Cryptography & Strict Access Controls', duration: '10 mins read', type: 'pdf', contentUrl: 'https://nexara.secure.server/docs/pci-2.pdf', sortOrder: 2 },
    ],
  });

  const quizPci = await prisma.quiz.create({
    data: {
      courseId: coursePci.id,
      title: 'PCI-DSS Compliance Certification Quiz',
      timeLimitSeconds: 300,
      passingScore: 70,
    },
  });

  await prisma.question.createMany({
    data: [
      { quizId: quizPci.id, type: 'multiple-choice', text: 'Which storage element is NEVER allowed to be kept after credit card authorization is completed?', options: ['Cardholder Name', 'Expiration Date', 'Sensitive Authentication Data (CVV/PIN)', 'PAN Number'], correctAnswer: 'Sensitive Authentication Data (CVV/PIN)', sortOrder: 1 },
    ],
  });

  // 5. GDPR
  const courseGdpr = await prisma.course.create({
    data: {
      id: '4397cfb2-adfa-4c48-bbf3-b183ef9ac7a2',
      title: 'GDPR General Data Privacy Compliance Regulations',
      description: 'Learn the foundational rules regarding data processor audits, consent, and employee privacy protection regulations.',
      isMandatory: true,
      deadline: new Date('2026-08-30T00:00:00Z'),
    },
  });

  await prisma.chapter.createMany({
    data: [
      { courseId: courseGdpr.id, title: 'Foundations of European Privacy Legislation & Right to Be Forgotten', duration: '9:00', type: 'video', contentUrl: 'https://nexara.secure.server/stream/gdpr-1', sortOrder: 1 },
      { courseId: courseGdpr.id, title: 'Client Data Portability & Consent Mechanisms', duration: '12 mins read', type: 'pdf', contentUrl: 'https://nexara.secure.server/docs/gdpr-2.pdf', sortOrder: 2 },
    ],
  });

  const quizGdpr = await prisma.quiz.create({
    data: {
      courseId: courseGdpr.id,
      title: 'GDPR General Privacy Certification Quiz',
      timeLimitSeconds: 240,
      passingScore: 70,
    },
  });

  await prisma.question.createMany({
    data: [
      { quizId: quizGdpr.id, type: 'multiple-choice', text: 'Whose data rights are protected under European Union GDPR regulations?', options: ['Only EU citizens', 'Any individual located inside the EU (data subjects)', 'Only corporations headquartered in the EU', 'Global internet users universally'], correctAnswer: 'Any individual located inside the EU (data subjects)', sortOrder: 1 },
    ],
  });

  console.log('[Seed] Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
