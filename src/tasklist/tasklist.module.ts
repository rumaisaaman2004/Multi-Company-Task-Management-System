import { Module } from '@nestjs/common';
import { TaskListController } from './tasklist.controller';
import { TaskListService } from './tasklist.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [TaskListController],
  providers: [TaskListService, PrismaService],
})
export class TaskListModule {}
