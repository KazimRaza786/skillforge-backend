export class CertificateIssuedEvent {
  constructor(
    public readonly userId: string,
    public readonly courseId: string,
    public readonly enrolmentId: string,
    public readonly employeeName: string,
    public readonly courseTitle: string,
    public readonly teamId: string | null,
  ) {}
}
