import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { TodoGateway } from '../websocket/todo/todo.gateway';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';

@Injectable()
export class TodoService {
  constructor(
    private readonly prisma: PrismaService,
    private todoGateway: TodoGateway, // ✅ Gateway inject
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    @InjectQueue('notification') private notificationQueue: Queue, // ✅ queue inject
  ) {}

  // ------------------------
  // 🔹 Create Todo
  // ------------------------
  async create(createTodoDto: CreateTodoDto, creatorId: string) {
    // Assignee validation
    if (createTodoDto.assigneeId) {
      const membership = await this.prisma.projectMember.findFirst({
        where: {
          projectId: createTodoDto.projectId,
          userId: createTodoDto.assigneeId,
        },
      });

      if (!membership) {
        throw new ForbiddenException('Assignee must be a project member');
      }
    }

    const todo = await this.prisma.todo.create({
      data: {
        title: createTodoDto.title,
        description: createTodoDto.description ?? '',
        status: createTodoDto.status,
        priority: createTodoDto.priority,
        dueDate: createTodoDto.dueDate ? new Date(createTodoDto.dueDate) : null,
        projectId: createTodoDto.projectId,
        taskListId: createTodoDto.taskListId ?? null,
        assigneeId: createTodoDto.assigneeId ?? null,
        createdById: creatorId,
      },
      include: {
        assignee: true,
        taskList: true,
      },
    });

    // ✅ WebSocket: notify clients
    this.todoGateway.sendTodoCreated(todo);

    // ✅ Add job to notification queue
    await this.notificationQueue.add('send-email', {
      email: 'user@example.com', // 👈 replace with actual user email if needed
      message: `Your todo "${todo.title}" was created successfully!`,
    });

    return todo;
  }

  // ------------------------
  // 🔹 Get all Todos visible to a user
  // ------------------------
  async findAll(userId: string) {
    return this.prisma.todo.findMany({
      where: {
        OR: [{ createdById: userId }, { assigneeId: userId }],
      },
      include: {
        taskList: true,
        assignee: true,
      },
    });
  }

  // ------------------------
  // 🔹 Get a single Todo
  // ------------------------
  async findOne(todoId: string) {
    const todo = await this.prisma.todo.findUnique({
      where: { id: todoId },
      include: {
        taskList: true,
        assignee: true,
      },
    });

    if (!todo) {
      throw new NotFoundException(`Todo with ID ${todoId} not found`);
    }
    return todo;
  }

  // ------------------------
  // 🔹 Update Todo
  // ------------------------
  async update(todoId: string, updateDto: UpdateTodoDto) {
    if (updateDto.assigneeId && updateDto.projectId) {
      const membership = await this.prisma.projectMember.findFirst({
        where: {
          projectId: updateDto.projectId,
          userId: updateDto.assigneeId,
        },
      });

      if (!membership) {
        throw new ForbiddenException('Assignee must be a project member');
      }
    }

    try {
      const todo = await this.prisma.todo.update({
        where: { id: todoId },
        data: {
          title: updateDto.title ?? undefined,
          description: updateDto.description ?? undefined,
          status: updateDto.status ?? undefined,
          priority: updateDto.priority ?? undefined,
          dueDate: updateDto.dueDate ? new Date(updateDto.dueDate) : undefined,
          taskListId: updateDto.taskListId ?? undefined,
          assigneeId: updateDto.assigneeId ?? undefined,
        },
        include: {
          assignee: true,
          taskList: true,
        },
      });

      this.todoGateway.sendTodoUpdate(todo);

      return todo;
    } catch {
      throw new NotFoundException(`Todo with ID ${todoId} not found`);
    }
  }

  // ------------------------
  // 🔹 Delete Todo
  // ------------------------
  async remove(todoId: string) {
    try {
      await this.prisma.todo.delete({ where: { id: todoId } });

      this.todoGateway.sendTodoDeleted(todoId);

      return { success: true, message: 'Todo deleted successfully' };
    } catch {
      throw new NotFoundException(`Todo with ID ${todoId} not found`);
    }
  }
}
