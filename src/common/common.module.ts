import { Module } from '@nestjs/common';
import { ProjectRoleGuard } from './guards/project-role.guard';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  providers: [ProjectRoleGuard, PrismaService],
  exports: [ProjectRoleGuard, PrismaService],
})
export class CommonModule {}
