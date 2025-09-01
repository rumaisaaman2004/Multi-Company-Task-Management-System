// src/todo/dto/create-todo.dto.ts
import { TodoPriority, TodoStatus } from '@prisma/client';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  IsDateString,
} from 'class-validator';

export class CreateTodoDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(TodoStatus)
  @IsNotEmpty()
  status: TodoStatus; // 'TODO' | 'IN_PROGRESS' | 'DONE' (Prisma enum)

  @IsEnum(TodoPriority)
  @IsNotEmpty()
  priority: TodoPriority; // 'LOW' | 'MEDIUM' | 'HIGH' (Prisma enum)

  @IsDateString()
  @IsOptional()
  dueDate?: string;

  @IsUUID()
  @IsNotEmpty()
  projectId: string;

  @IsUUID()
  @IsOptional()
  taskListId: string;

  @IsUUID()
  @IsOptional()
  assigneeId?: string;

  // creator ko abhi body se le rahe ho — isliye DTO me rakha hai
  @IsUUID()
  @IsNotEmpty()
  createdById: string;
}

export { TodoStatus, TodoPriority };
