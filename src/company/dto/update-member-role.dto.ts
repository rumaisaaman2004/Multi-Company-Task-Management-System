import { IsEnum } from 'class-validator';
export class UpdateMemberRoleDto {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  @IsEnum(['OWNER', 'ADMIN', 'MEMBER'] as any)
  role!: 'OWNER' | 'ADMIN' | 'MEMBER';
}
