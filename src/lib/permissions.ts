import type { PermissionCode } from '@/lib/types/permission.type';
import { SUPER_PERMISSION } from '@/lib/types/permission.type';

export function hasPermission(
  granted: string[],
  required: PermissionCode | PermissionCode[],
): boolean {
  if (granted.includes(SUPER_PERMISSION)) {
    return true;
  }

  const codes = Array.isArray(required) ? required : [required];

  return codes.every((code) => granted.includes(code));
}
