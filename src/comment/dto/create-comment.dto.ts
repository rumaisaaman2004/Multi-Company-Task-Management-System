// src/comments/dto/create-comment.dto.ts
import { IsString, IsUUID } from 'class-validator';

export class CreateCommentDto {
  @IsString()
  content: string;

  @IsUUID()
  todoId: string;
}
