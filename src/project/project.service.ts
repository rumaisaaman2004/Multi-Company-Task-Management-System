import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { Role } from '@prisma/client';

@Injectable()
export class ProjectService {
  constructor(private prisma: PrismaService) {}

  // -----------------------
  // 🔹 Helper Methods
  // -----------------------

  // Ensure user is a member of a company
  private async ensureCompanyMember(companyId: string, userId: string) {
    const member = await this.prisma.companyUser.findFirst({
      where: { companyId, userId },
    });
    if (!member) throw new ForbiddenException('User not a company member');
    return member;
  }

  // Ensure user is a member of a project
  private async ensureProjectMember(projectId: string, userId: string) {
    const member = await this.prisma.projectMember.findFirst({
      where: { projectId, userId },
    });
    if (!member) throw new ForbiddenException('User not a project member');
    return member;
  }

  // Ensure user is an admin of a project
  private async ensureProjectAdmin(projectId: string, userId: string) {
    const member = await this.ensureProjectMember(projectId, userId);
    if (member.role !== Role.ADMIN && member.role !== Role.OWNER) {
      throw new ForbiddenException(
        'Only project admins can perform this action',
      );
    }
    return member;
  }

  // -----------------------
  // 🔹 Create Project
  // -----------------------
  async create(companyId: string, dto: CreateProjectDto, userId: string) {
    try {
      await this.ensureCompanyMember(companyId, userId);

      const project = await this.prisma.project.create({
        data: {
          name: dto.name,
          key: dto.key,
          description: dto.description,
          companyId,
          ownerId: userId,
          createdById: userId,
        },
      });

      // ✅ Automatically add owner as project member
      await this.prisma.projectMember.create({
        data: {
          projectId: project.id,
          userId: userId,
          role: Role.OWNER,
        },
      });

      return project;
    } catch (err) {
      console.error('Project create error:', err);
      throw err;
    }
  }

  // -----------------------
  // 🔹 Get all projects of a company for a user
  // -----------------------
  async getCompanyProjects(companyId: string, userId: string) {
    await this.ensureCompanyMember(companyId, userId);

    const projects = await this.prisma.project.findMany({
      where: { companyId },
    });

    return projects;
  }

  // -----------------------
  // 🔹 Add user to project (only admin)
  // -----------------------
  async addUserToProject(
    projectId: string,
    actingUserId: string,
    targetUserId: string,
    role: Role = Role.MEMBER,
  ) {
    await this.ensureProjectAdmin(projectId, actingUserId);

    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });
    if (!project) throw new NotFoundException('Project not found');

    const existing = await this.prisma.projectMember.findFirst({
      where: { projectId, userId: targetUserId },
    });
    if (existing) throw new BadRequestException('User already in project');

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const added = await this.prisma.projectMember.create({
      data: { projectId, userId: targetUserId, role },
    });

    return { success: true, projectId, userId: targetUserId, role };
  }

  // -----------------------
  // 🔹 Remove user from project (only admin)
  // -----------------------
  async removeUserFromProject(
    projectId: string,
    actingUserId: string,
    targetUserId: string,
  ) {
    await this.ensureProjectAdmin(projectId, actingUserId);

    const member = await this.prisma.projectMember.findFirst({
      where: { projectId, userId: targetUserId },
    });
    if (!member) throw new NotFoundException('User not part of project');

    await this.prisma.projectMember.delete({ where: { id: member.id } });

    return {
      success: true,
      projectId,
      userId: targetUserId,
      message: 'User removed from project',
    };
  }

  // -----------------------
  // 🔹 Get project details for a user (with access control)
  // -----------------------
  async getProjectForUser(projectId: string, userId: string) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      include: { members: true, company: { include: { users: true } } },
    });
    if (!project) throw new NotFoundException('Project not found');

    const isMember = project.members.some((m) => m.userId === userId);
    const isAdminOrOwner = project.company.users.some(
      (u) =>
        u.id === userId && (u.role === Role.ADMIN || u.role === Role.OWNER),
    );

    if (!isMember && !isAdminOrOwner)
      throw new ForbiddenException('Access denied');

    return project;
  }
}
