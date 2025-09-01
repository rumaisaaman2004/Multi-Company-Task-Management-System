// src/common/decorators/company-roles.decorator.ts
import { SetMetadata } from '@nestjs/common';
import { Role } from '@prisma/client';

export const COMPANY_ROLES_KEY = 'company_roles';
export const CompanyRoles = (...roles: Role[]) =>
  SetMetadata(COMPANY_ROLES_KEY, roles);
