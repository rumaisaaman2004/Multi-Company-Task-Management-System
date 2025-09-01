import { SetMetadata } from '@nestjs/common';
import { Role } from '../roles.enum';

export const PROJECT_ROLES_KEY = 'project_roles';
export const ProjectRoles = (...roles: Role[]) =>
  SetMetadata(PROJECT_ROLES_KEY, roles);
