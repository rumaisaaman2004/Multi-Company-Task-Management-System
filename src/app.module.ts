import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BullModule } from '@nestjs/bull'; // ✅ BullMQ import
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './user/user.module';
import { InviteModule } from './invite/invite.module';
import { CompanyModule } from './company/company.module';
import { ProjectModule } from './project/project.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TaskListModule } from './tasklist/tasklist.module';
import { TodoModule } from './todo/todo.module';
import { CommentModule } from './comment/comment.module';
import { TodoGateway } from './websocket/todo/todo.gateway';
import { NotificationModule } from './queue/notification.module';

@Module({
  imports: [
    InviteModule,
    CompanyModule,
    ProjectModule,
    TaskListModule,
    TodoModule,
    CommentModule,
    NotificationModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    AuthModule,
    UsersModule,

    // ✅ BullMQ config
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    BullModule.forRoot({
      redis: {
        host: 'localhost',
        port: 6379,
      },
    }),
  ],
  controllers: [AppController],
  providers: [AppService, TodoGateway],
})
export class AppModule {}
