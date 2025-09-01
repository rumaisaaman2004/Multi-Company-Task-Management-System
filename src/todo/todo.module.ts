import { Module } from '@nestjs/common';
import { TodoService } from './todo.service';
import { TodoController } from './todo.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { TodoGateway } from '../websocket/todo/todo.gateway';
import { BullModule } from '@nestjs/bull'; // agar notification logic alag module me hai
import { PrismaService } from 'src/prisma/prisma.service';
import { NotificationModule } from 'src/queue/notification.module';

@Module({
  imports: [
    PrismaModule,
    NotificationModule, //
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    BullModule.registerQueue({
      name: 'notification', // ✅ queue ka name jo @InjectQueue me use hua
    }),
  ],
  controllers: [TodoController],
  providers: [TodoService, PrismaService, TodoGateway],
})
export class TodoModule {}
