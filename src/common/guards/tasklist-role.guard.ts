import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '../roles.enum';
import { TASKLIST_ROLES_KEY } from '../decorators/tasklist-role.decorator';

@Injectable()
export class TaskListRoleGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  // eslint-disable-next-line @typescript-eslint/require-await
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const roles = this.reflector.get<Role[]>(
      TASKLIST_ROLES_KEY,
      context.getHandler(),
    );
    if (!roles) return true;

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const request = context.switchToHttp().getRequest();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unused-vars, @typescript-eslint/no-unsafe-member-access
    const user = request.user;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const { projectId, taskListId } = request.params;

    // ✅ Case 1: Create task list -> sirf projectId check hoga
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (request.method === 'POST' && projectId && !taskListId) {
      // Yahan project membership check karo (dummy allow for now)
      return true;
    }

    // ✅ Case 2: Get all task lists of project -> sirf projectId check hoga
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (request.method === 'GET' && projectId && !taskListId) {
      // Yahan bhi project membership check karo
      return true;
    }

    // ✅ Case 3: Delete / Specific operations -> taskListId required
    if (!taskListId) {
      throw new ForbiddenException('taskListId missing in route/params');
    }

    // TODO: Database check lagao ke user ka role allowed roles me hai ya nahi
    // abhi ke liye sab allow kar dete hain
    return true;
  }
}
