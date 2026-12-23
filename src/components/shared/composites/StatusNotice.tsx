import { format, parseISO } from 'date-fns';
import { TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';

import { vnZone } from '@/lib/time';
import { cn } from '@/lib/utils';

type StatusNoticeProps = {
  title: string;
  reason: string;
  actorName?: string | null;
  timestamp?: string | null;
  extra?: ReactNode;
  tone?: 'destructive' | 'neutral';
  className?: string;
};

export function StatusNotice({
  title,
  reason,
  actorName,
  timestamp,
  extra,
  tone = 'destructive',
  className,
}: StatusNoticeProps) {
  const isNeutral = tone === 'neutral';

  return (
    <div
      className={cn(
        'flex gap-3 rounded-lg border p-4 sm:p-5',
        isNeutral ? 'bg-muted/40' : 'border-destructive/30 bg-destructive/5',
        className,
      )}
    >
      <TriangleAlert
        className={cn(
          'mt-0.5 size-5 shrink-0',
          isNeutral ? 'text-muted-foreground' : 'text-destructive',
        )}
      />
      <div className="min-w-0 space-y-1">
        <p
          className={cn(
            'text-sm font-medium',
            isNeutral ? 'text-foreground' : 'text-destructive',
          )}
        >
          {title}
        </p>
        <p className="text-sm text-foreground">{reason}</p>
        {actorName && timestamp ? (
          <p className="text-xs text-muted-foreground">
            {actorName} ·{' '}
            {format(parseISO(timestamp, { in: vnZone }), 'dd/MM/yyyy HH:mm')}
          </p>
        ) : null}
        {extra}
      </div>
    </div>
  );
}
