import type { IconProps } from '@solar-icons/react';
import type { ComponentType, ReactNode } from 'react';

import { cn } from '@/lib/utils';

type OrderDetailSectionCardProps = {
  icon: ComponentType<IconProps>;
  title: string;
  action?: ReactNode;
  className?: string;
  contentClassName?: string;
  children: ReactNode;
};

export function OrderDetailSectionCard({
  icon: IconComponent,
  title,
  action,
  className,
  contentClassName,
  children,
}: OrderDetailSectionCardProps) {
  return (
    <section
      className={cn(
        'h-fit overflow-hidden rounded-lg bg-card shadow-card',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/60 px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-2 font-heading text-base font-medium tracking-tight text-foreground">
          <IconComponent className="size-4 text-muted-foreground" />
          {title}
        </div>
        {action ? (
          <div className="flex items-center gap-2">{action}</div>
        ) : null}
      </div>
      <div className={cn('p-4 sm:p-5', contentClassName)}>{children}</div>
    </section>
  );
}
