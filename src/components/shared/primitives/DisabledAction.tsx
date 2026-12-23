import type { ComponentProps, ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

type DisabledActionProps = {
  label: string;
  hint?: string;
  size?: ComponentProps<typeof Button>['size'];
  className?: string;
  children: ReactNode;
};

export function DisabledAction({
  label,
  hint = 'tính năng sắp có',
  size = 'icon-sm',
  className,
  children,
}: DisabledActionProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span
            // biome-ignore lint/a11y/noNoninteractiveTabindex: the disabled button takes no focus, so the wrapper carries the tooltip for keyboard users
            tabIndex={0}
          >
            <Button
              type="button"
              variant="outline"
              size={size}
              className={cn(
                'pointer-events-none bg-card text-muted-foreground',
                className,
              )}
              aria-label={label}
              disabled
            >
              {children}
            </Button>
          </span>
        }
      />
      <TooltipContent>{`${label} — ${hint}`}</TooltipContent>
    </Tooltip>
  );
}
