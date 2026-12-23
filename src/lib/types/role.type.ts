import type { PermissionCode } from '@/lib/types/permission.type';

export type Role = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  permissions: PermissionCode[];
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
};

export type RoleRef = Pick<Role, 'id' | 'code' | 'name'>;
