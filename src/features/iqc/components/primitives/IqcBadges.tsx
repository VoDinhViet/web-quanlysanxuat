import { Badge } from '@/components/ui/badge';
import {
  IqcDisposition,
  IqcResult,
  IqcStatus,
  iqcDispositionLabels,
  iqcResultLabels,
  iqcStatusLabels,
} from '@/lib/types/iqc.type';
import { cn } from '@/lib/utils';

type BadgeStyle = {
  badge: string;
  dot: string;
};

export const iqcResultStyles: Record<IqcResult, BadgeStyle> = {
  [IqcResult.PASS]: {
    badge: 'bg-success/10 text-success',
    dot: 'bg-success',
  },
  [IqcResult.FAIL]: {
    badge: 'bg-destructive/10 text-destructive',
    dot: 'bg-destructive',
  },
};

type IqcResultBadgeProps = {
  result: IqcResult | null;
  className?: string;
};

export function IqcResultBadge({ result, className }: IqcResultBadgeProps) {
  if (!result) {
    return <span className="text-xs text-muted-foreground">—</span>;
  }

  const { badge, dot } = iqcResultStyles[result];

  return (
    <Badge variant="outline" className={cn(badge, className)}>
      <span className={cn('size-1.5 rounded-full', dot)} />
      {iqcResultLabels[result]}
    </Badge>
  );
}

export const iqcDispositionStyles: Record<IqcDisposition, BadgeStyle> = {
  [IqcDisposition.CONCESSION]: {
    badge: 'bg-warning-soft text-warning-ink',
    dot: 'bg-amber-500 dark:bg-amber-400',
  },
  [IqcDisposition.SORT]: {
    badge: 'bg-violet-soft text-violet-ink',
    dot: 'bg-violet-500 dark:bg-violet-400',
  },
  [IqcDisposition.RETURN]: {
    badge: 'border-dashed bg-transparent text-muted-foreground',
    dot: 'bg-muted-foreground/60',
  },
};

type IqcDispositionBadgeProps = {
  disposition: IqcDisposition;
  className?: string;
};

export function IqcDispositionBadge({
  disposition,
  className,
}: IqcDispositionBadgeProps) {
  const { badge, dot } = iqcDispositionStyles[disposition];

  return (
    <Badge variant="outline" className={cn(badge, className)}>
      <span className={cn('size-1.5 rounded-full', dot)} />
      {iqcDispositionLabels[disposition]}
    </Badge>
  );
}

export const iqcStatusStyles: Record<IqcStatus, BadgeStyle> = {
  [IqcStatus.DRAFT]: {
    badge: 'bg-muted text-muted-foreground',
    dot: 'bg-muted-foreground/60',
  },
  [IqcStatus.PENDING]: {
    badge: 'bg-warning-soft text-warning-ink',
    dot: 'bg-amber-500 dark:bg-amber-400',
  },
  [IqcStatus.IN_PROGRESS]: {
    badge: 'bg-info-soft text-info-ink',
    dot: 'bg-blue-500 dark:bg-blue-400',
  },
  [IqcStatus.COMPLETED]: {
    badge: 'bg-success/10 text-success',
    dot: 'bg-success',
  },
  [IqcStatus.CANCELLED]: {
    badge: 'bg-destructive/10 text-destructive',
    dot: 'bg-destructive',
  },
};

type IqcStatusBadgeProps = {
  status: IqcStatus;
  className?: string;
};

export function IqcStatusBadge({ status, className }: IqcStatusBadgeProps) {
  const { badge, dot } = iqcStatusStyles[status];

  return (
    <Badge variant="outline" className={cn(badge, className)}>
      <span className={cn('size-1.5 rounded-full', dot)} />
      {iqcStatusLabels[status]}
    </Badge>
  );
}
