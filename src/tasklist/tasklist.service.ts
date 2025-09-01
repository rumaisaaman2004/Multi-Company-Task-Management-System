import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TaskListService {
  constructor(private readonly prisma: PrismaService) {}

  // 1️⃣ Create a task list
  async create(projectId: string, name: string, userId: string) {
    // Check if user belongs to project
    const membership = await this.prisma.projectMember.findFirst({
      where: { projectId, userId, isActive: true },
    });
    if (!membership) {
      throw new ForbiddenException('You are not a member of this project');
    }

    // Create the task list
    return this.prisma.taskList.create({
      data: {
        projectId,
        name,
        createdBy: userId, // matches your Prisma schema
      },
    });
  }

  // 2️⃣ Get all task lists in a project
  async getProjectTaskLists(projectId: string, userId: string) {
    const membership = await this.prisma.projectMember.findFirst({
      where: { projectId, userId, isActive: true },
    });
    if (!membership) {
      throw new ForbiddenException('You are not a member of this project');
    }

    return this.prisma.taskList.findMany({
      where: { projectId },
      orderBy: { createdAt: 'asc' }, // Use an existing column
    });
  }

  // 3️⃣ Delete a task list
  async delete(taskListId: string, userId: string) {
    const taskList = await this.prisma.taskList.findUnique({
      where: { id: taskListId },
    });
    if (!taskList) {
      throw new NotFoundException('Task list not found');
    }

    const membership = await this.prisma.projectMember.findFirst({
      where: { projectId: taskList.projectId, userId, isActive: true },
    });
    if (!membership || !['OWNER', 'ADMIN'].includes(membership.role)) {
      throw new ForbiddenException('Insufficient permissions to delete');
    }

    return this.prisma.taskList.delete({ where: { id: taskListId } });
  }
}
