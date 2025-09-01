import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global() // Global bana do taki har jagah accessible ho
@Module({
  providers: [PrismaService],
  exports: [PrismaService], // export bhi zaroori hai
})
export class PrismaModule {}
