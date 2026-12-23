import type { ErrorComponentProps } from '@tanstack/react-router';
import { useRouter, useRouterState } from '@tanstack/react-router';
import { AlertOctagon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useSessionWatchdog } from '@/features/auth/api';
import { getErrorMessage } from '@/lib/utils';

export function DefaultCatchBoundary({ error }: ErrorComponentProps) {
  const router = useRouter();
  const isAuthedArea = useRouterState({
    select: (state) =>
      state.matches.some((match) => match.routeId === '/(authed)'),
  });
  useSessionWatchdog(isAuthedArea);

  return (
    <div className="flex min-h-svh w-full flex-col items-center justify-center gap-4 bg-background p-6 text-center text-foreground">
      <AlertOctagon className="size-10 text-destructive" />
      <p className="text-sm font-medium text-muted-foreground">
        {getErrorMessage(error)}
      </p>
      <Button type="button" onClick={() => void router.invalidate()}>
        Thử lại
      </Button>
    </div>
  );
}
