import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

type DisabledActionProps = {
  label: string;
  hint?: string;
  children: ReactNode;
};

export function DisabledAction({
  label,
  hint = 'tính năng sắp có',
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
              size="icon-sm"
              className="pointer-events-none bg-card text-muted-foreground"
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
