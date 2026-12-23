import type { ComponentProps } from 'react';

import { CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export function ManageCardTitle({
  className,
  ...props
}: ComponentProps<typeof CardTitle>) {
  return (
    <CardTitle className={cn('text-sm font-medium', className)} {...props} />
  );
}
