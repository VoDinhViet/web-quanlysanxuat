import type { QueryClient } from '@tanstack/react-query';
import type { MakeRouteMatchUnion } from '@tanstack/react-router';
import { redirect } from '@tanstack/react-router';
import { currentSessionQueryOptions } from '@/features/auth/api/options';
import { hasPermission } from '@/lib/permissions';
import { resolveInternalRedirect } from '@/lib/redirect';
import { requiredPermissionForPath } from '@/lib/route-permissions';
import type { CurrentSession } from '@/lib/types/login.type';

export async function requireSession(
  location: { href: string },
  queryClient: QueryClient,
): Promise<CurrentSession> {
  try {
    return await queryClient.query({
      ...currentSessionQueryOptions,
      staleTime: 'static',
    });
  } catch {
    throw redirect({
      to: '/login',
      search: { redirectTo: location.href },
    });
  }
}

export async function redirectIfAuthenticated(
  redirectTo: string | undefined,
  queryClient: QueryClient,
): Promise<void> {
  try {
    await queryClient.query({
      ...currentSessionQueryOptions,
      staleTime: 0,
      retry: false,
    });
  } catch {
    return;
  }

  throw redirect({ href: resolveInternalRedirect(redirectTo) });
}

export function requireRoutePermissions(
  permissions: string[],
  matches: ReadonlyArray<MakeRouteMatchUnion>,
): void {
  const required = matches
    .map((match) => requiredPermissionForPath(match.fullPath))
    .filter((code) => code !== null);

  if (!hasPermission(permissions, required)) {
    throw redirect({ to: '/manage' });
  }
}
