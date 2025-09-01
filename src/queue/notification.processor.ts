import { Process, Processor } from '@nestjs/bull';
import type { Job } from 'bull';

// eslint-disable-next-line @typescript-eslint/no-unsafe-call
@Processor('notification')
export class NotificationProcessor {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  @Process('send-email') // job type
  // eslint-disable-next-line @typescript-eslint/require-await
  async handleSendEmail(job: Job) {
    console.log('📩 Sending email...', job.data);
    // yahan actual email / notification logic aayega
  }
}
