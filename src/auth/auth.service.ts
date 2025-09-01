// src/auth/auth.service.ts
import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../user/user.service';
import { Role, User } from '@prisma/client';
import * as bcrypt from 'bcrypt';

type AuthUser = User & {
  passwordHash?: string;
  refreshTokenHash?: string | null;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
  ) {}

  /** 🔑 Generate access + refresh tokens */
  private signTokens(user: AuthUser) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_SECRET,
      expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET,
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    });

    return { accessToken, refreshToken };
  }

  /** 🔐 Store hashed refresh token */
  private async storeRefreshToken(userId: string, refreshToken: string) {
    const hashed = await bcrypt.hash(refreshToken, 10);
    await this.usersService.updateRefreshToken(userId, hashed);
  }

  /** 👤 Register (supports MEMBER & OWNER) */
  async register(
    body: { name: string; email: string; password: string },
    role: Role = Role.MEMBER,
  ) {
    const { name, email, password } = body;

    const existing = await this.usersService.findByEmail(email);
    if (existing) throw new BadRequestException('Email already registered');

    const newUser = await this.usersService.createUser({
      name,
      email,
      password,
      role,
    });

    const newUserAuth = newUser as AuthUser;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash: _, refreshTokenHash: __, ...safeUser } = newUserAuth;

    const tokens = this.signTokens(newUserAuth);
    await this.storeRefreshToken(newUserAuth.id, tokens.refreshToken);

    return { message: 'Registration successful', ...tokens, user: safeUser };
  }

  /** 👤 Login (validates role) */
  async login(body: { email: string; password: string }, role: Role) {
    const { email, password } = body;

    const user = (await this.usersService.validateUser(
      email,
      password,
    )) as AuthUser;

    if (!user) throw new UnauthorizedException('Invalid credentials');
    if (user.role !== role)
      throw new ForbiddenException(`User is not a ${role}`);

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash: _, refreshTokenHash: __, ...safeUser } = user;

    const tokens = this.signTokens(user);
    await this.storeRefreshToken(user.id, tokens.refreshToken);

    return { message: 'Login successful', ...tokens, user: safeUser };
  }

  /** 🔄 Refresh Token */
  async refresh(userId: string, presentedRt: string) {
    const user = (await this.usersService.findByIdWithRefreshToken(
      userId,
    )) as AuthUser;

    if (!user) throw new ForbiddenException('Access Denied');
    if (!user.refreshTokenHash)
      throw new ForbiddenException('No refresh token stored');

    const isMatch = await bcrypt.compare(presentedRt, user.refreshTokenHash);
    if (!isMatch) {
      await this.usersService.updateRefreshToken(user.id, null);
      throw new ForbiddenException('Invalid refresh token');
    }

    const tokens = this.signTokens(user);
    await this.storeRefreshToken(user.id, tokens.refreshToken);

    return { message: 'Tokens refreshed', ...tokens };
  }

  /** 🚪 Logout */
  async logout(userId: string) {
    await this.usersService.updateRefreshToken(userId, null);
    return { message: 'Logged out successfully' };
  }

  /** ✅ Guard Validation */
  async validateUserForGuard(email: string, password: string) {
    const user = (await this.usersService.validateUser(
      email,
      password,
    )) as AuthUser;

    if (!user) return null;

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash: _, refreshTokenHash: __, ...safeUser } = user;
    return safeUser;
  }
}
