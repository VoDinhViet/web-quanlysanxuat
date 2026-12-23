import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type RowActionsProps = {
  children: ReactNode;
  className?: string;
};

export function RowActions({ children, className }: RowActionsProps) {
  return (
    <div className={cn('flex items-center justify-center gap-1.5', className)}>
      {children}
    </div>
  );
}
