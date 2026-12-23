import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import { currentPermissionsQueryOptions } from '@/features/auth/api';
import type { ManageRoutePath } from '@/lib/route-permissions';
import { canAccessRoute } from '@/lib/route-permissions';

type RoutePermissionGateProps = {
  route: ManageRoutePath;
  children: ReactNode;
  fallback?: ReactNode;
};

export function RoutePermissionGate({
  route,
  children,
  fallback = null,
}: RoutePermissionGateProps) {
  const { data: permissions } = useQuery(currentPermissionsQueryOptions);

  return canAccessRoute(route, permissions ?? []) ? children : fallback;
}
