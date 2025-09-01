// src/auth/auth.controller.ts
import { Controller, Post, Body, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { JwtRefreshGuard } from './jwt-refresh.guard';
import type { Request } from 'express';
import { LoginDto, RegisterDto } from 'src/user/user.controller';
import { Role } from '@prisma/client';

interface JwtPayload {
  sub: string;
  email: string;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /** 👤 User Registration / Signup (default MEMBER) */
  @Post('register')
  async register(
    @Body() dto: { name: string; email: string; password: string },
  ) {
    try {
      return await this.authService.register(dto, Role.MEMBER);
    } catch (err) {
      console.error('🔥 Register Error:', err);
      throw err;
    }
  }

  /** 👤 Login (default MEMBER) */
  @Post('login')
  async login(@Body() dto: { email: string; password: string }) {
    try {
      return await this.authService.login(dto, Role.MEMBER);
    } catch (err) {
      console.error('🔥 Login Error:', err);
      throw err;
    }
  }

  /** 🔄 Refresh tokens */
  @UseGuards(JwtRefreshGuard)
  @Post('refresh')
  async refresh(@Req() req: Request, @Body('refreshToken') bodyRt?: string) {
    try {
      const cookies = req.cookies as Record<string, string> | undefined;
      const presentedRt =
        bodyRt ||
        (req.headers['x-refresh-token'] as string) ||
        cookies?.refreshToken;

      if (!presentedRt) throw new Error('Refresh token not provided');

      const user = req.user as JwtPayload;
      const userId = user?.sub;
      if (!userId) throw new Error('Unauthorized');

      return await this.authService.refresh(userId, presentedRt);
    } catch (err) {
      console.error('🔥 Refresh Error:', err);
      throw err;
    }
  }

  /** 🚪 Logout */
  @UseGuards(JwtAuthGuard)
  @Post('logout')
  async logout(@Req() req: Request) {
    try {
      const user = req.user as JwtPayload;
      const userId = user?.sub;
      if (!userId) throw new Error('Unauthorized');

      return await this.authService.logout(userId);
    } catch (err) {
      console.error('🔥 Logout Error:', err);
      throw err;
    }
  }

  /** 👑 Owner Register */
  @Post('owner/register')
  async registerOwner(@Body() dto: RegisterDto) {
    return this.authService.register(dto, Role.OWNER);
  }

  /** 👑 Owner Login */
  @Post('owner/login')
  async loginOwner(@Body() dto: LoginDto) {
    return this.authService.login(dto, Role.OWNER);
  }
}
