import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';

@Injectable()
export class JwtRefreshGuard extends AuthGuard('jwt-refresh') {
  canActivate(context: ExecutionContext) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const request: Request = context.switchToHttp().getRequest();
    // logged-in user id automatically available via JWT
    return super.canActivate(context);
  }
}
