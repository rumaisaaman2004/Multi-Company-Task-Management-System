import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Invite, Role, InviteStatus } from '@prisma/client';

@Injectable()
export class InviteService {
  constructor(private readonly prisma: PrismaService) {}

  // 1. Create Invite
  async createInvite(
    companyId: string,
    invitedById: string,
    email: string,
    role: Role = Role.MEMBER, // Default MEMBER if not provided
  ): Promise<Invite> {
    return this.prisma.invite.create({
      data: {
        companyId,
        email,
        invitedById,
        role,
        status: InviteStatus.PENDING,
      },
    });
  }

  // 2. Get User's Pending Invites
  async getUserInvites(userId: string): Promise<Invite[]> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true },
    });

    if (!user) return [];

    return this.prisma.invite.findMany({
      where: {
        email: user.email,
        status: InviteStatus.PENDING,
      },
    });
  }

  // 3. Accept Invite
  async acceptInvite(inviteId: string, userId: string): Promise<string> {
    const invite = await this.prisma.invite.findUnique({
      where: { id: inviteId },
    });

    if (!invite) {
      throw new NotFoundException('Invite not found');
    }
    if (invite.status !== InviteStatus.PENDING) {
      throw new ForbiddenException('Invite is not pending');
    }

    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    await this.prisma.companyMember.create({
      data: {
        companyId: invite.companyId,
        userId,
        role: invite.role,
      },
    });

    await this.prisma.invite.update({
      where: { id: inviteId },
      data: { status: InviteStatus.ACCEPTED },
    });

    return 'Invite accepted successfully';
  }

  // 4. Reject Invite
  async rejectInvite(inviteId: string): Promise<string> {
    const invite = await this.prisma.invite.findUnique({
      where: { id: inviteId },
    });

    if (!invite) {
      throw new NotFoundException('Invite not found');
    }
    if (invite.status !== InviteStatus.PENDING) {
      throw new ForbiddenException('Invite is not pending');
    }

    await this.prisma.invite.update({
      where: { id: inviteId },
      data: { status: InviteStatus.REVOKED }, // ✅ REJECTED → REVOKED
    });

    return 'Invite rejected successfully';
  }
}
