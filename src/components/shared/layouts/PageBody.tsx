import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type PageBodyProps = {
  className?: string;
  children: ReactNode;
};

export function PageBody({ className, children }: PageBodyProps) {
  return (
    <div
      className={cn('flex w-full flex-col gap-4 p-4 sm:p-5 lg:p-6', className)}
    >
      {children}
    </div>
  );
}
