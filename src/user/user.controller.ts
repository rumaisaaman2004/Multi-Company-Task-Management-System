// src/user/user.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  UnauthorizedException,
  InternalServerErrorException,
  UseGuards,
  Req,
  ConflictException,
} from '@nestjs/common';
import { UsersService } from './user.service';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from '../auth/auth.service';
import { Role } from '@prisma/client';
import { Request } from 'express';
import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';
import * as bcrypt from 'bcryptjs';

// ===================== DTOs =====================
export class RegisterDto {
  [x: string]: string;
  @IsNotEmpty()
  name: string;

  @IsEmail()
  email: string;

  @MinLength(6)
  password: string;
}

export class LoginDto {
  @IsEmail()
  email: string;

  @MinLength(6)
  password: string;
}

interface JwtPayload {
  sub: string; // user id
  email: string;
  role: Role;
}

// ===================== CONTROLLER =====================
@Controller('users')
export class UserController {
  constructor(
    private readonly userService: UsersService,
    private readonly authService: AuthService,
  ) {}

  // ✅ Protected route: Get profile
  @UseGuards(AuthGuard('jwt'))
  @Get('profile')
  getProfile(@Req() req: Request & { user: JwtPayload }) {
    return req.user;
  }

  // ✅ Register route
  @Post('register')
  async register(@Body() body: RegisterDto) {
    try {
      const passwordHash = await bcrypt.hash(body.password, 10);

      const user = await this.userService.createUser({
        name: body.name,
        email: body.email,
        password: passwordHash,
        role: body.role || 'MEMBER', // default role agar nahi diya
      });

      return { message: 'Registration successful', user };
    } catch (err: unknown) {
      if (err instanceof ConflictException) {
        throw err; // directly throw Conflict (409)
      }
      console.error('Register error:', err);
      throw new InternalServerErrorException('Something went wrong');
    }
  }

  // ✅ Get all users
  @Get()
  async getAllUsers() {
    return this.userService.getAllUsers();
  }

  // ✅ Login route
  @Post('login')
  async login(@Body() body: LoginDto) {
    try {
      const user = await this.userService.validateUser(
        body.email,
        body.password,
      );

      if (!user) {
        throw new UnauthorizedException('Invalid email or password');
      }
      const tokens = await this.authService.login(body, Role.OWNER);

      return {
        message: 'Login successful',
        user, // already safe (password is excluded in service)
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      };
    } catch (err) {
      console.error('Login error:', err instanceof Error ? err.message : err);
      throw new InternalServerErrorException('Something went wrong');
    }
  }
}
