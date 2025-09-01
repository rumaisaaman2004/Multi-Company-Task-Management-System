import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { NotificationProcessor } from './notification.processor';

@Module({
  imports: [
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    BullModule.registerQueue({
      name: 'notification', // Queue ka naam
    }),
  ],
  providers: [NotificationProcessor],
})
export class NotificationModule {}
