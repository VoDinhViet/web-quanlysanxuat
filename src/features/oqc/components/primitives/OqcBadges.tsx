import { Badge } from '@/components/ui/badge';
import { IqcResult, iqcResultLabels } from '@/lib/types/iqc.type';
import {
  OqcDisposition,
  OqcStatus,
  oqcDispositionLabels,
  oqcStatusLabels,
} from '@/lib/types/oqc.type';
import { cn } from '@/lib/utils';

type BadgeStyle = {
  badge: string;
  dot: string;
};

const oqcResultStyles: Record<IqcResult, BadgeStyle> = {
  [IqcResult.PASS]: {
    badge: 'bg-success-soft text-success-ink',
    dot: 'bg-success',
  },
  [IqcResult.FAIL]: {
    badge: 'bg-destructive/10 text-destructive',
    dot: 'bg-destructive',
  },
};

type OqcResultBadgeProps = {
  result: IqcResult | null;
  className?: string;
};

export function OqcResultBadge({ result, className }: OqcResultBadgeProps) {
  if (!result) {
    return <span className="text-xs text-muted-foreground">—</span>;
  }

  const { badge, dot } = oqcResultStyles[result];

  return (
    <Badge variant="outline" className={cn(badge, className)}>
      <span className={cn('size-1.5 rounded-full', dot)} />
      {iqcResultLabels[result]}
    </Badge>
  );
}

export const oqcStatusStyles: Record<OqcStatus, BadgeStyle> = {
  [OqcStatus.DRAFT]: {
    badge: 'bg-neutral-soft text-neutral-ink',
    dot: 'bg-muted-foreground/60',
  },
  [OqcStatus.PENDING]: {
    badge: 'bg-warning-soft text-warning-ink',
    dot: 'bg-warning',
  },
  [OqcStatus.IN_PROGRESS]: {
    badge: 'bg-info-soft text-info-ink',
    dot: 'bg-info',
  },
  [OqcStatus.COMPLETED]: {
    badge: 'bg-success-soft text-success-ink',
    dot: 'bg-success',
  },
};

type OqcStatusBadgeProps = {
  status: OqcStatus;
  className?: string;
};

export function OqcStatusBadge({ status, className }: OqcStatusBadgeProps) {
  const { badge, dot } = oqcStatusStyles[status];

  return (
    <Badge variant="outline" className={cn(badge, className)}>
      <span className={cn('size-1.5 rounded-full', dot)} />
      {oqcStatusLabels[status]}
    </Badge>
  );
}

const oqcDispositionStyles: Record<OqcDisposition, BadgeStyle> = {
  [OqcDisposition.ACCEPT]: {
    badge: 'bg-warning-soft text-warning-ink',
    dot: 'bg-warning',
  },
  [OqcDisposition.REWORK]: {
    badge: 'bg-info-soft text-info-ink',
    dot: 'bg-info',
  },
  [OqcDisposition.SCRAP]: {
    badge: 'bg-destructive/10 text-destructive',
    dot: 'bg-destructive',
  },
  [OqcDisposition.SORT]: {
    badge: 'bg-violet-soft text-violet-ink',
    dot: 'bg-violet-ink',
  },
};

type OqcDispositionBadgeProps = {
  disposition: OqcDisposition;
  className?: string;
};

export function OqcDispositionBadge({
  disposition,
  className,
}: OqcDispositionBadgeProps) {
  const { badge, dot } = oqcDispositionStyles[disposition];

  return (
    <Badge variant="outline" className={cn(badge, className)}>
      <span className={cn('size-1.5 rounded-full', dot)} />
      {oqcDispositionLabels[disposition]}
    </Badge>
  );
}
