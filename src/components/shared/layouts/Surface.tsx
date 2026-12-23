import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type SurfaceProps = {
  className?: string;
  contentClassName?: string;
  children: ReactNode;
};

export function Surface({
  className,
  contentClassName,
  children,
}: SurfaceProps) {
  return (
    <section
      className={cn(
        'overflow-hidden rounded-lg bg-card shadow-card',
        className,
      )}
    >
      <div className={cn('flex min-w-0 flex-col', contentClassName)}>
        {children}
      </div>
    </section>
  );
}
