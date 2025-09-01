import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service';
import { COMPANY_ROLES_KEY } from '../decorators/company-roles.decorator';
import { Request } from 'express';
import { JwtPayload } from '../../auth/types/jwt-payload';

@Injectable()
export class CompanyRoleGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const roles =
      this.reflector.getAllAndOverride<string[]>(COMPANY_ROLES_KEY, [
        ctx.getHandler(),
        ctx.getClass(),
      ]) || [];

    if (roles.length === 0) return true;

    const req = ctx
      .switchToHttp()
      .getRequest<Request & { user?: JwtPayload }>();

    const userId: string | undefined = req.user?.sub;
    const companyId: string | undefined =
      (req.params as { companyId?: string }).companyId ||
      (req.body as { companyId?: string }).companyId;

    if (!companyId) {
      throw new ForbiddenException('companyId missing in route/params');
    }

    // Check membership in the database
    const membership = await this.prisma.companyUser.findFirst({
      where: { companyId, userId },
      select: { role: true },
    });

    if (!membership) {
      throw new ForbiddenException('Not a member of this company');
    }

    if (!roles.includes(membership.role)) {
      throw new ForbiddenException('Insufficient role');
    }

    return true;
  }
}
