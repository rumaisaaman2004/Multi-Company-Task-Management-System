import {
  Controller,
  Post,
  Param,
  Body,
  Get,
  Delete,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { GetUser } from '../auth/get-user.decorator';
import { ProjectService } from './project.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { Role } from '../common/roles.enum';
import { ProjectRoleGuard } from '../common/guards/project-role.guard';
import { ProjectRoles } from '../common/decorators/project-role.decorator';

@UseGuards(JwtAuthGuard)
@Controller('companies/:companyId/projects')
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  // 1️⃣ Create a project (OWNER or ADMIN of the company)
  @UseGuards(ProjectRoleGuard)
  @ProjectRoles(Role.OWNER, Role.ADMIN)
  @Post()
  async createProject(
    @Param('companyId') companyId: string,
    @Body() dto: CreateProjectDto,
    @GetUser('id') userId: string,
  ) {
    if (!userId) {
      throw new BadRequestException('Authenticated user not found');
    }
    return this.projectService.create(companyId, dto, userId);
  }

  // 2️⃣ List all projects in a company (any member)
  @UseGuards(ProjectRoleGuard)
  @ProjectRoles(Role.OWNER, Role.ADMIN, Role.MEMBER) // allow all roles
  @Get()
  async getCompanyProjects(
    @Param('companyId') companyId: string,
    @GetUser('id') userId: string,
  ) {
    if (!userId) {
      throw new BadRequestException('Authenticated user not found');
    }
    return this.projectService.getCompanyProjects(companyId, userId);
  }

  // 3️⃣ Add user to a project (OWNER or ADMIN only)
  @UseGuards(ProjectRoleGuard)
  @ProjectRoles(Role.OWNER, Role.ADMIN)
  @Post(':projectId/users')
  async addUserToProject(
    @Param('projectId') projectId: string,
    @Body('userId') targetUserId: string,
    @Body('role') role: Role,
    @GetUser('id') actingUserId: string, // acting user
  ) {
    if (!actingUserId) {
      throw new BadRequestException('Authenticated user not found');
    }
    if (!targetUserId || !role) {
      throw new BadRequestException('UserId and Role are required');
    }
    return this.projectService.addUserToProject(
      projectId,
      actingUserId, // acting user
      targetUserId, // target user
      role,
    );
  }

  // 4️⃣ Remove user from project (OWNER or ADMIN only)
  @UseGuards(ProjectRoleGuard)
  @ProjectRoles(Role.OWNER, Role.ADMIN)
  @Delete(':projectId/users/:userId')
  async removeUserFromProject(
    @Param('projectId') projectId: string,
    @Param('userId') targetUserId: string,
    @GetUser('id') actingUserId: string,
  ) {
    if (!actingUserId) {
      throw new BadRequestException('Authenticated user not found');
    }
    return this.projectService.removeUserFromProject(
      projectId,
      actingUserId,
      targetUserId,
    );
  }
}
