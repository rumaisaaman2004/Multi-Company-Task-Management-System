import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service';
import { PROJECT_ROLES_KEY } from '../decorators/project-role.decorator';
import { Request } from 'express';
import { Role } from '../roles.enum';
import { JwtPayload } from '../../auth/get-user.decorator';

@Injectable()
export class ProjectRoleGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const roles =
      this.reflector.getAllAndOverride<Role[]>(PROJECT_ROLES_KEY, [
        ctx.getHandler(),
        ctx.getClass(),
      ]) || [];

    if (roles.length === 0) return true; // no restriction

    const req = ctx
      .switchToHttp()
      .getRequest<Request & { user?: JwtPayload }>();

    const userId = req.user?.sub; // ✅ match JwtPayload

    if (!userId) {
      throw new ForbiddenException('User not authenticated');
    }

    const { projectId, companyId } = req.params as {
      projectId?: string;
      companyId?: string;
    };

    // ---------------- Project-level check ----------------
    if (projectId) {
      const membership = await this.prisma.projectMember.findFirst({
        where: { projectId, userId },
        select: { role: true },
      });

      if (!membership) {
        throw new ForbiddenException('Not a member of this project');
      }

      if (!roles.includes(membership.role)) {
        throw new ForbiddenException('Insufficient project role');
      }

      return true;
    }

    // ---------------- Company-level check ----------------
    if (companyId) {
      const membership = await this.prisma.companyUser.findFirst({
        where: { companyId, userId },
        select: { role: true },
      });

      if (!membership) {
        throw new ForbiddenException('Not a member of this company');
      }

      if (!roles.includes(membership.role)) {
        throw new ForbiddenException('Insufficient company role');
      }

      return true;
    }

    return true; // routes without projectId/companyId
  }
}
