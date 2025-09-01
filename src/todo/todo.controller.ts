// src/todo/todo.controller.ts
import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Param,
  Body,
} from '@nestjs/common';
import { TodoService } from './todo.service';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';

@Controller('todos')
export class TodoController {
  constructor(private readonly todoService: TodoService) {}

  // CREATE
  @Post()
  create(@Body() createTodoDto: CreateTodoDto) {
    // NOTE: creatorId ko real project me auth token se lena hoga
    const creatorId = createTodoDto.createdById;
    return this.todoService.create(createTodoDto, creatorId);
  }

  // GET ALL (user visible todos)
  @Get('user/:userId')
  findAll(@Param('userId') userId: string) {
    return this.todoService.findAll(userId);
  }

  // GET ONE
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.todoService.findOne(id);
  }

  // UPDATE
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateTodoDto: UpdateTodoDto) {
    return this.todoService.update(id, updateTodoDto);
  }

  // DELETE
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.todoService.remove(id);
  }
}
