import type { ReactNode } from 'react';

import { useHasPermission } from '@/hooks/use-permissions';
import type { PermissionCode } from '@/lib/types/permission.type';

type PermissionGateProps = {
  permission: PermissionCode | PermissionCode[];
  children: ReactNode;
  fallback?: ReactNode;
};

export function PermissionGate({
  permission,
  children,
  fallback = null,
}: PermissionGateProps) {
  return useHasPermission(permission) ? children : fallback;
}
