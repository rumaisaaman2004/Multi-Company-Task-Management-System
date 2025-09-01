// src/auth/jwt-refresh.strategy.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Request } from 'express';
import { ConfigService } from '@nestjs/config';

interface JwtPayload {
  sub: string; // user id
  email: string;
  role: string;
}

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(private readonly config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request): string | null => {
          if (!req) return null;

          // ✅ multi-source support
          const cookies = req.cookies as Record<string, string> | undefined;
          return (
            cookies?.['refresh_token'] ??
            (req.headers['x-refresh-token'] as string) ??
            // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
            (req.body?.refreshToken as string) ??
            null
          );
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_REFRESH_SECRET') || 'refresh-secret',
      passReqToCallback: true,
    });
  }

  validate(
    req: Request,
    payload: JwtPayload,
  ): JwtPayload & { refreshToken: string } {
    // ✅ still checking cookies type-safe
    const cookies = req.cookies as Record<string, string> | undefined;
    const refreshToken =
      cookies?.['refresh_token'] ||
      (req.headers['x-refresh-token'] as string) ||
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      (req.body?.refreshToken as string);

    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token not found');
    }

    return { ...payload, refreshToken };
  }
}
