// src/todo/dto/update-todo.dto.ts
import {
  IsString,
  IsOptional,
  IsEnum,
  IsUUID,
  IsDateString,
} from 'class-validator';
import { TodoStatus, TodoPriority } from '@prisma/client';

export class UpdateTodoDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(TodoStatus, {
    message: 'Status must be TODO, IN_PROGRESS, or DONE',
  })
  status?: TodoStatus;

  @IsOptional()
  @IsEnum(TodoPriority, {
    message: 'Priority must be LOW, MEDIUM, or HIGH',
  })
  priority?: TodoPriority;

  @IsOptional()
  @IsDateString({}, { message: 'dueDate must be a valid ISO 8601 date string' })
  dueDate?: string;

  @IsOptional()
  @IsUUID('4', { message: 'assigneeId must be a valid UUID' })
  assigneeId?: string;

  @IsOptional()
  @IsUUID('4', { message: 'taskListId must be a valid UUID' })
  taskListId?: string;

  // agar update ke sath projectId bhejna ho (assignee membership check ke liye)
  @IsOptional()
  @IsUUID('4', { message: 'projectId must be a valid UUID' })
  projectId?: string;
}
