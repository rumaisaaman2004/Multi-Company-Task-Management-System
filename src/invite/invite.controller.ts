import {
  Controller,
  Post,
  Body,
  Param,
  UseGuards,
  Patch,
  Get,
  NotImplementedException,
} from '@nestjs/common';
import { InviteService } from './invite.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CompanyRoleGuard } from '../common/guards/company-role.guard';
import { CompanyRoles } from '../common/decorators/company-roles.decorator';
import { Role } from '@prisma/client';
import { GetUser } from '../auth/get-user.decorator';

/**
 * Controller to manage invites.
 * - Keeps the original `createInvite` route as-is (Owner/Admin guarded).
 * - Adds "my invites", "accept" and "reject" endpoints in a safe, typed way.
 *
 * Note: This file types the expected InviteService methods locally.
 * If your InviteService lacks any method, a NotImplementedException will be thrown at runtime.
 */

type InviteServiceInterface = {
  createInvite(
    companyId: string,
    invitedById: string,
    email: string,
  ): Promise<unknown>;
  getUserInvites?(userId: string): Promise<unknown>;
  acceptInvite?(inviteId: string, userId: string): Promise<unknown>;
  rejectInvite?(inviteId: string, userId: string): Promise<unknown>;
};

@Controller('companies')
export class InviteController {
  constructor(private readonly inviteService: InviteService) {}

  private svc(): InviteServiceInterface {
    // Cast to a locally-typed interface so TypeScript knows the expected method signatures.
    return this.inviteService as unknown as InviteServiceInterface;
  }

  // -----------------------------
  // 1) Create Invite (OWNER | ADMIN)
  // -----------------------------
  @UseGuards(JwtAuthGuard, CompanyRoleGuard)
  @CompanyRoles(Role.OWNER, Role.ADMIN)
  @Post(':companyId/invite')
  async createInvite(
    @Param('companyId') companyId: string,
    @Body('email') email: string,
    @GetUser('id') invitedById: string,
  ): Promise<unknown> {
    const svc = this.svc();
    if (typeof svc.createInvite !== 'function') {
      throw new NotImplementedException(
        'InviteService.createInvite is not implemented',
      );
    }
    // returns whatever the service returns (typed as unknown to satisfy ESLint)
    return await svc.createInvite(companyId, invitedById, email);
  }

  // -----------------------------
  // 2) Get My Pending Invites (logged-in user)
  // -----------------------------
  @UseGuards(JwtAuthGuard)
  @Get('my-invites')
  async getMyInvites(@GetUser('id') userId: string): Promise<unknown> {
    const svc = this.svc();
    if (typeof svc.getUserInvites !== 'function') {
      throw new NotImplementedException(
        'InviteService.getUserInvites is not implemented',
      );
    }
    return await svc.getUserInvites(userId);
  }

  // -----------------------------
  // 3) Accept Invite (logged-in user)
  // -----------------------------
  @UseGuards(JwtAuthGuard)
  @Patch('invite/:inviteId/accept')
  async acceptInvite(
    @Param('inviteId') inviteId: string,
    @GetUser('id') userId: string,
  ): Promise<unknown> {
    const svc = this.svc();
    if (typeof svc.acceptInvite !== 'function') {
      throw new NotImplementedException(
        'InviteService.acceptInvite is not implemented',
      );
    }
    return await svc.acceptInvite(inviteId, userId);
  }

  // -----------------------------
  // 4) Reject Invite (logged-in user)
  // -----------------------------
  @UseGuards(JwtAuthGuard)
  @Patch('invite/:inviteId/reject')
  async rejectInvite(
    @Param('inviteId') inviteId: string,
    @GetUser('id') userId: string,
  ): Promise<unknown> {
    const svc = this.svc();
    if (typeof svc.rejectInvite !== 'function') {
      throw new NotImplementedException(
        'InviteService.rejectInvite is not implemented',
      );
    }
    return await svc.rejectInvite(inviteId, userId);
  }
}
