import { 
  WebSocketGateway, 
  WebSocketServer, 
  OnGatewayConnection, 
  OnGatewayDisconnect 
} from '@nestjs/websockets';
import { OnEvent } from '@nestjs/event-emitter';
import { Server, Socket } from 'socket.io';
import { CertificateIssuedEvent } from '../certificates/events/certificate-issued.event';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class NotificationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth?.token as string | undefined;

      if (!token) {
        console.warn('[WS] Connection authorization failed: token missing. Disconnecting client.');
        client.disconnect();
        return;
      }

      // Stripping Bearer prefix if present
      const cleanToken = token.startsWith('Bearer ') ? token.slice(7) : token;

      // Authenticate socket using JWT Access Token
      const payload = this.jwtService.verify(cleanToken, {
        secret: process.env.JWT_ACCESS_SECRET || 'nexara_sf_access_key_secret_2026_xyz',
      });

      if (payload.role === 'Manager' && payload.teamId) {
        client.join(`manager_team_${payload.teamId}`);
        console.log(`[WS] Manager authenticated. Joined room: manager_team_${payload.teamId}`);
      } else {
        console.log(`[WS] Non-manager client or client without team joined. ID: ${client.id}`);
      }
    } catch (err) {
      console.warn('[WS] Connection authorization failed:', err instanceof Error ? err.message : err);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    console.log(`[WS] Client disconnected: ${client.id}`);
  }

  @OnEvent('certificate.issued')
  handleCertificateIssued(event: CertificateIssuedEvent) {
    if (event.teamId) {
      const room = `manager_team_${event.teamId}`;
      const payload = {
        message: `Team member ${event.employeeName} just completed ${event.courseTitle}`,
        employeeName: event.employeeName,
        courseTitle: event.courseTitle,
        courseName: event.courseTitle,
        issuedAt: new Date(),
      };

      // Broadcast to room
      this.server.to(room).emit('certificate_issued', payload);
      console.log(`[WS] Broadcasted completion event to room ${room}:`, payload.message);
    }
  }
}
