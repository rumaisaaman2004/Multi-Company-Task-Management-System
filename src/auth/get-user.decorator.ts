import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';

export interface JwtPayload {
  sub: string; // userId
  email: string;
  role: string;
}

export const GetUser = createParamDecorator(
  (data: 'id' | 'email' | 'role' | undefined, ctx: ExecutionContext) => {
    const request = ctx
      .switchToHttp()
      .getRequest<Request & { user?: JwtPayload }>();
    const user = request.user;

    if (!user) return undefined;

    if (data) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return user[data];
    }

    return user;
  },
);
