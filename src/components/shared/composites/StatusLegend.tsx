import type { IconProps } from '@solar-icons/react';
import type { ComponentType, ReactNode } from 'react';

import { cn } from '@/lib/utils';

type StatusLegendItem = {
  key: string;
  badge: ReactNode;
  description: string;
};

type StatusLegendProps = {
  icon: ComponentType<IconProps>;
  title: string;
  items: StatusLegendItem[];
  className?: string;
};

export function StatusLegend({
  icon: IconComponent,
  title,
  items,
  className,
}: StatusLegendProps) {
  return (
    <div className={cn('space-y-2.5', className)}>
      <div className="flex items-center gap-1.5 font-medium text-foreground">
        <IconComponent className="size-4 text-primary" />
        <span>{title}</span>
      </div>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.key} className="flex items-start gap-2">
            {item.badge}
            <span className="text-muted-foreground">{item.description}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
