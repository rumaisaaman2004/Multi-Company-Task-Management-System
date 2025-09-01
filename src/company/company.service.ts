import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role, InviteStatus } from '@prisma/client';

export interface InviteResponse {
  id: string;
  email: string;
  status: InviteStatus;
  invitedById: string | null;
  companyId: string;
  role: Role;
}

@Injectable()
export class CompanyService {
  constructor(private readonly prisma: PrismaService) {}

  async createCompany(userId: string, name: string, slug: string) {
    return await this.prisma.company.create({
      data: {
        name,
        slug,
        createdById: userId,
        ownerId: userId,
        companyUsers: {
          create: { userId, role: Role.OWNER },
        },
      },
    });
  }

  async addUserToCompany(companyId: string, userId: string, role: Role) {
    const existing = await this.prisma.companyUser.findFirst({
      where: { companyId, userId },
    });
    if (existing) throw new BadRequestException('User already a member');

    return await this.prisma.companyUser.create({
      data: { companyId, userId, role },
    });
  }

  async removeUserFromCompany(
    companyId: string,
    targetUserId: string,
    actorUserId: string,
  ) {
    const actor = await this.prisma.companyUser.findFirst({
      where: { companyId, userId: actorUserId },
    });
    if (!actor) throw new ForbiddenException('Not a company member');
    if (!(actor.role === Role.OWNER || actor.role === Role.ADMIN))
      throw new ForbiddenException('Only OWNER/ADMIN can remove users');

    const target = await this.prisma.companyUser.findFirst({
      where: { companyId, userId: targetUserId },
    });
    if (!target) throw new NotFoundException('Target not in company');
    if (targetUserId === actorUserId)
      throw new BadRequestException('Cannot remove yourself');
    if (target.role === Role.OWNER && actor.role !== Role.OWNER)
      throw new ForbiddenException('Only OWNER can remove another OWNER');

    const owners = await this.prisma.companyUser.count({
      where: { companyId, role: Role.OWNER },
    });
    if (target.role === Role.OWNER && owners <= 1)
      throw new BadRequestException('Cannot remove the last OWNER');

    const projects = await this.prisma.project.findMany({
      where: { companyId },
      select: { id: true },
    });
    const projectIds = projects.map((p) => p.id);

    await this.prisma.$transaction([
      this.prisma.todo.updateMany({
        where: {
          assigneeId: targetUserId,
          taskList: { projectId: { in: projectIds } },
        },
        data: { assigneeId: null },
      }),
      this.prisma.projectMember.deleteMany({
        where: { userId: targetUserId, projectId: { in: projectIds } },
      }),
      this.prisma.companyUser.deleteMany({
        where: { companyId, userId: targetUserId },
      }),
    ]);

    return { success: true, message: 'User removed from company' };
  }

  async getUserCompanies(userId: string) {
    return await this.prisma.companyUser.findMany({
      where: { userId },
      include: { company: true },
    });
  }

  async createInvite(
    companyId: string,
    email: string,
    invitedById: string,
    role: Role = Role.MEMBER,
  ): Promise<InviteResponse> {
    const invite = await this.prisma.invite.create({
      data: {
        email,
        companyId,
        status: InviteStatus.PENDING,
        invitedById,
        role,
      },
    });

    // ✅ cast status to InviteStatus
    return {
      id: invite.id,
      email: invite.email,
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion
      status: invite.status as InviteStatus,
      invitedById: invite.invitedById,
      companyId: invite.companyId,
      role: invite.role,
    };
  }

  async listMembers(companyId: string) {
    return await this.prisma.companyUser.findMany({
      where: { companyId },
      select: {
        userId: true,
        role: true,
        user: { select: { id: true, email: true, name: true } },
      },
    });
  }

  async acceptInvite(inviteId: string, userId: string) {
    const invite = await this.prisma.invite.findUnique({
      where: { id: inviteId },
    });
    if (!invite) throw new NotFoundException('Invite not found');
    if (invite.status !== InviteStatus.PENDING)
      throw new BadRequestException('Invite already used');

    const existing = await this.prisma.companyUser.findFirst({
      where: { companyId: invite.companyId, userId },
    });
    if (existing) throw new BadRequestException('User already a member');

    await this.prisma.companyUser.create({
      data: { companyId: invite.companyId, userId, role: invite.role },
    });

    await this.prisma.invite.update({
      where: { id: inviteId },
      data: { status: InviteStatus.ACCEPTED },
    });

    return { success: true, message: 'Invite accepted and user added' };
  }

  async declineInvite(inviteId: string, userId: string) {
    const invite = await this.prisma.invite.findUnique({
      where: { id: inviteId },
    });
    if (!invite) throw new NotFoundException('Invite not found');

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) throw new NotFoundException('User not found');

    if (invite.email !== user.email) {
      throw new BadRequestException('This invite is not for you');
    }

    return await this.prisma.invite.update({
      where: { id: inviteId },

      data: { status: InviteStatus.DECLINED },
    });
  }

  async createProject(
    companyId: string,
    name: string,
    ownerId: string,
    createdById: string,
  ) {
    return await this.prisma.project.create({
      data: {
        name,
        companyId,
        ownerId,
        createdById,
        key: Math.random().toString(36).substring(2, 8),
      },
    });
  }

  async getCompanyProjects(companyId: string) {
    return await this.prisma.project.findMany({ where: { companyId } });
  }
}
