import type { ErrorComponentProps } from '@tanstack/react-router';
import { createFileRoute, Outlet, useRouter } from '@tanstack/react-router';
import { AlertOctagon } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { AppSidebar } from '@/components/shared/layouts/AppSidebar';
import { LayoutPagePending } from '@/components/shared/layouts/LayoutPagePending';
import { Button } from '@/components/ui/button';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { useAskEmbed } from '@/features/ask/hooks/use-ask-embed';
import { useSessionWatchdog } from '@/features/auth/api';
import {
  requireRoutePermissions,
  requireSession,
} from '@/features/auth/api/guard';
import {
  currentPermissionsQueryOptions,
  currentUserQueryOptions,
} from '@/features/auth/api/options';
import { getSidebarDefaultOpen } from '@/lib/sidebar-state';
import { getErrorMessage } from '@/lib/utils';

export const Route = createFileRoute('/(authed)')({
  beforeLoad: async ({ location, context, matches }) => {
    const user = await requireSession(location, context.queryClient);
    const [permissions] = await Promise.all([
      context.queryClient.query({
        ...currentPermissionsQueryOptions,
        staleTime: 'static',
      }),
      context.queryClient.query({
        ...currentUserQueryOptions,
        staleTime: 'static',
      }),
    ]);

    requireRoutePermissions(permissions, matches);

    return { user, permissions };
  },
  headers: () => ({ 'Cache-Control': 'private, no-store' }),
  component: AuthedLayout,
  pendingComponent: AuthedLayoutPending,
  errorComponent: AuthedErrorFallback,
});

function AuthedErrorFallback({ error }: ErrorComponentProps) {
  const router = useRouter();
  const message = getErrorMessage(error);
  useSessionWatchdog();

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 bg-background p-6 text-center text-foreground">
      <AlertOctagon className="size-10 text-destructive" />
      <p className="text-sm font-medium text-muted-foreground">{message}</p>
      <Button type="button" onClick={() => void router.invalidate()}>
        Thử lại
      </Button>
    </main>
  );
}

type AuthedShellProps = {
  children: ReactNode;
};

function AuthedShell({ children }: AuthedShellProps) {
  return (
    <SidebarProvider
      defaultOpen={getSidebarDefaultOpen()}
      style={
        {
          '--sidebar-width': '16.25rem',
        } as CSSProperties
      }
    >
      <AppSidebar />
      <SidebarInset className="min-w-0">
        <div className="flex min-h-svh flex-col text-foreground">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

function AuthedLayout() {
  useSessionWatchdog();
  useAskEmbed();

  return (
    <AuthedShell>
      <Outlet />
    </AuthedShell>
  );
}

function AuthedLayoutPending() {
  return (
    <AuthedShell>
      <LayoutPagePending />
    </AuthedShell>
  );
}
