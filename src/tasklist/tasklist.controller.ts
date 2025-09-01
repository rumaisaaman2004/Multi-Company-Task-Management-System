import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Body,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { TaskListService } from './tasklist.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { GetUser } from '../auth/get-user.decorator';
import { TaskListRoleGuard } from '../common/guards/tasklist-role.guard';
import { TaskListRoles } from '../common/decorators/tasklist-role.decorator';
import { Role } from '../common/roles.enum';
import { CreateTaskListDto } from './dto/create-tasklist.dto';

@UseGuards(JwtAuthGuard)
@Controller('projects/:projectId/tasklists')
export class TaskListController {
  constructor(private readonly taskListService: TaskListService) {}

  // 1️⃣ Create a task list (OWNER, ADMIN, MEMBER)
  @UseGuards(TaskListRoleGuard)
  @TaskListRoles(Role.OWNER, Role.ADMIN, Role.MEMBER)
  @Post()
  async createTaskList(
    @Param('projectId') projectId: string,
    @Body() dto: CreateTaskListDto,
    @GetUser('id') userId: string,
  ) {
    if (!dto.name) {
      throw new BadRequestException('Task list name is required');
    }
    return this.taskListService.create(projectId, dto.name, userId);
  }

  // 2️⃣ Get all task lists of a project
  @UseGuards(TaskListRoleGuard)
  @TaskListRoles(Role.OWNER, Role.ADMIN, Role.MEMBER)
  @Get()
  async getProjectTaskLists(
    @Param('projectId') projectId: string,
    @GetUser('id') userId: string,
  ) {
    return this.taskListService.getProjectTaskLists(projectId, userId);
  }

  // 3️⃣ Delete a task list (OWNER or ADMIN only)
  @UseGuards(TaskListRoleGuard)
  @TaskListRoles(Role.OWNER, Role.ADMIN)
  @Delete(':taskListId')
  async deleteTaskList(
    @Param('taskListId') taskListId: string,
    @GetUser('id') userId: string,
  ) {
    return this.taskListService.delete(taskListId, userId);
  }
}
