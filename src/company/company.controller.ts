import {
  Controller,
  Post,
  Body,
  Param,
  Get,
  UseGuards,
  BadRequestException,
  Delete,
} from '@nestjs/common';
import { CompanyService, InviteResponse } from './company.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { GetUser } from '../auth/get-user.decorator';
import { CompanyRoleGuard } from '../common/guards/company-role.guard';
import { CompanyRoles } from '../common/decorators/company-roles.decorator';
import { Role } from '@prisma/client'; // ✅ Prisma Role enum import
import { RolesGuard } from '../common/guards/roles.guard';

@UseGuards(JwtAuthGuard)
@Controller('companies')
export class CompanyController {
  inviteService: any;
  constructor(private readonly companyService: CompanyService) {}

  // Create a new company
  @Post()
  async createCompany(
    @GetUser('id') userId: string,
    @Body('name') name: string,
    @Body('slug') slug: string,
  ) {
    if (!userId) throw new BadRequestException('User ID not found from token');
    if (!name || !slug)
      throw new BadRequestException('Name and slug are required');

    return await this.companyService.createCompany(userId, name, slug);
  }

  // Invite a user to the company (OWNER or ADMIN only)
  @UseGuards(CompanyRoleGuard)
  @CompanyRoles(Role.OWNER, Role.ADMIN) // ✅ Prisma Role
  @Post(':companyId/invite')
  async createInvite(
    @Param('companyId') companyId: string,
    @Body('email') email: string,
    @GetUser('id') userId: string,
    @Body('role') role: Role = Role.MEMBER,
  ): Promise<InviteResponse> {
    if (!email) throw new BadRequestException('Email is required');
    return await this.companyService.createInvite(
      companyId,
      email,
      userId,
      role,
    );
  }

  // Add a user to the company (OWNER or ADMIN only)
  @UseGuards(CompanyRoleGuard)
  @CompanyRoles(Role.OWNER, Role.ADMIN) // ✅ Prisma Role
  @Post(':companyId/users')
  async addUser(
    @Param('companyId') companyId: string,
    @Body('userId') userId: string,
    @Body('role') role: Role,
  ) {
    if (!userId || !role)
      throw new BadRequestException('UserId and Role are required');
    return await this.companyService.addUserToCompany(companyId, userId, role);
  }

  // Remove a user from the company (OWNER or ADMIN only)
  @UseGuards(CompanyRoleGuard)
  @CompanyRoles(Role.OWNER, Role.ADMIN) // ✅ Prisma Role
  @Delete(':companyId/users/:userId')
  async removeUser(
    @Param('companyId') companyId: string,
    @Param('userId') targetUserId: string,
    @GetUser('id') actorId: string,
  ) {
    return await this.companyService.removeUserFromCompany(
      companyId,
      targetUserId,
      actorId,
    );
  }

  // Get all companies of the logged-in user
  @Get('my-companies')
  async getUserCompanies(@GetUser('id') userId: string): Promise<any> {
    if (!userId) throw new BadRequestException('User ID not found from token');
    return await this.companyService.getUserCompanies(userId);
  }

  // List all members of a company (any authenticated user)
  @UseGuards(RolesGuard)
  @Get(':companyId/members')
  async listMembers(@Param('companyId') companyId: string): Promise<any> {
    return await this.companyService.listMembers(companyId);
  }

  // Accept an invite to a company
  @Post('invites/:inviteId/accept')
  async acceptInvite(
    @Param('inviteId') inviteId: string,
    @GetUser('id') userId: string,
  ): Promise<any> {
    return await this.companyService.acceptInvite(inviteId, userId);
  }
  // Decline an invite to a company
  // Decline an invite to a company
  @Post('invites/:inviteId/decline')
  async declineInvite(
    @Param('inviteId') inviteId: string,
    @GetUser('id') userId: string,
  ): Promise<any> {
    return await this.companyService.declineInvite(inviteId, userId);
  }
}
