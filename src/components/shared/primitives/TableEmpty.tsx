import type { LucideIcon } from 'lucide-react';
import { Inbox } from 'lucide-react';
import type { ReactNode } from 'react';

import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { cn } from '@/lib/utils';

type TableEmptyProps = {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  colSpan?: number;
  error?: string;
  onRetry?: () => void;
};

export function TableEmpty({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
  colSpan,
  error,
  onRetry,
}: TableEmptyProps) {
  if (error) return <TableQueryError error={error} onRetry={onRetry} />;

  return (
    <Empty
      className={cn(
        colSpan ? 'border-0 py-10' : 'border border-border/70 bg-card',
        className,
      )}
    >
      <EmptyHeader className="max-w-lg">
        <EmptyMedia variant="icon">
          <Icon />
        </EmptyMedia>
        <EmptyTitle className={cn('capitalize', colSpan && 'text-base')}>
          {title}
        </EmptyTitle>
        {description && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>
      {action ? <EmptyContent>{action}</EmptyContent> : null}
    </Empty>
  );
}
