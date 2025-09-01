import { Module } from '@nestjs/common';
import { CompanyService } from './company.service';
import { CompanyController } from './company.controller';
import { AuthModule } from 'src/auth/auth.module';
import { InviteModule } from 'src/invite/invite.module';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  imports: [AuthModule, InviteModule, CompanyModule],
  providers: [CompanyService, PrismaService],
  controllers: [CompanyController],
})
export class CompanyModule {}
