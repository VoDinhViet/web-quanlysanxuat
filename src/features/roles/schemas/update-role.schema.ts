import { z } from 'zod';

import type { PermissionCode } from '@/lib/types/permission.type';
import type { Role } from '@/lib/types/role.type';
import { emptyToNull } from '@/lib/zod-transforms';

export const updateRoleSchema = z.object({
  roleId: z.uuid(),
  code: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập mã vai trò')
    .max(50, 'Mã vai trò tối đa 50 ký tự'),
  name: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập tên vai trò')
    .max(255, 'Tên vai trò tối đa 255 ký tự'),
  description: z
    .string()
    .trim()
    .max(500, 'Mô tả tối đa 500 ký tự')
    .transform(emptyToNull),
  permissions: z
    .array(
      z.custom<PermissionCode>(
        (value) => typeof value === 'string' && value.length > 0,
      ),
    )
    .min(1, 'Vui lòng chọn ít nhất một quyền'),
});

export type UpdateRoleSchema = z.input<typeof updateRoleSchema>;

export function getUpdateRoleDefaultValues(role: Role): UpdateRoleSchema {
  return {
    roleId: role.id,
    code: role.code,
    name: role.name,
    description: role.description ?? '',
    permissions: role.permissions,
  };
}
