import { SetMetadata } from '@nestjs/common';
import { Role } from '../roles.enum'; // ✅ import your Role enum

// Use this decorator for general RBAC
export const Roles = (...roles: Role[]) => SetMetadata('roles', roles);
