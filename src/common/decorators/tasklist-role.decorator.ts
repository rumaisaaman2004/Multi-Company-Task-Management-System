import { SetMetadata } from '@nestjs/common';
import { Role } from '../roles.enum';

export const TASKLIST_ROLES_KEY = 'tasklist_roles';
export const TaskListRoles = (...roles: Role[]) =>
  SetMetadata(TASKLIST_ROLES_KEY, roles);
