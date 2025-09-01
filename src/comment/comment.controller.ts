import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { CommentService } from './comment.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { GetUser } from '../auth/get-user.decorator';

@Controller('comments')
@UseGuards(JwtAuthGuard) // 🔐 Ensure all routes require authentication
export class CommentController {
  constructor(private readonly commentService: CommentService) {}

  /**
   * 1️⃣ Add a new comment to a Todo
   * POST /comments/:todoId
   */
  @Post(':todoId')
  async addComment(
    @Param('todoId') todoId: string,
    @GetUser('id') userId: string,
    @Body('body') body: string,
  ) {
    return this.commentService.addComment(todoId, userId, body);
  }

  /**
   * 2️⃣ Get all comments for a Todo
   * GET /comments/:todoId
   */
  @Get(':todoId')
  async getComments(
    @Param('todoId') todoId: string,
    @GetUser('id') userId: string,
  ) {
    return this.commentService.getTodoComments(todoId, userId);
  }

  @Delete(':commentId')
  async deleteComment(
    @Param('commentId') commentId: string,
    @GetUser('id') userId: string,
  ) {
    return this.commentService.deleteComment(commentId, userId);
  }
}
