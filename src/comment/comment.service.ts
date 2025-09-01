import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CommentService {
  constructor(private readonly prisma: PrismaService) {}

  // ------------------------
  // 🔹 Add a comment
  // ------------------------
  async addComment(todoId: string, userId: string, content: string) {
    const todo = await this.prisma.todo.findUnique({
      where: { id: todoId },
      include: { taskList: true },
    });

    if (!todo || !todo.taskList) {
      throw new NotFoundException('Todo or TaskList not found');
    }

    const member = await this.prisma.projectMember.findFirst({
      where: { projectId: todo.taskList.projectId, userId },
    });

    if (!member) {
      throw new ForbiddenException('You are not a member of this project');
    }

    return this.prisma.comment.create({
      data: {
        body: content, // 👈 set body
        content: content, // 👈 set content
        todoId,
        authorId: userId,
      },
    });
  }

  // ------------------------
  // 🔹 Get all comments for a Todo
  // ------------------------
  async getTodoComments(todoId: string, userId: string) {
    const todo = await this.prisma.todo.findUnique({
      where: { id: todoId },
      include: { taskList: true },
    });

    if (!todo || !todo.taskList) {
      throw new NotFoundException('Todo or TaskList not found');
    }

    const member = await this.prisma.projectMember.findFirst({
      where: { projectId: todo.taskList.projectId, userId },
    });

    if (!member) {
      throw new ForbiddenException('You are not a member of this project');
    }

    return this.prisma.comment.findMany({
      where: { todoId },
      orderBy: { createdAt: 'asc' },
      include: {
        author: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
    });
  }

  // ------------------------
  // 🔹 Delete a comment
  // ------------------------
  async deleteComment(commentId: string, userId: string) {
    const comment = await this.prisma.comment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.authorId !== userId) {
      throw new ForbiddenException('You can only delete your own comment');
    }

    await this.prisma.comment.delete({
      where: { id: commentId },
    });

    return { success: true, message: 'Comment deleted successfully' };
  }
}
