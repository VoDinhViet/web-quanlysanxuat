import { Clock, TriangleAlert } from 'lucide-react';

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  PurchaseLedgerWarning,
  purchaseLedgerWarningDescriptions,
  purchaseLedgerWarningLabels,
} from '@/lib/types/purchase-ledger.type';
import { cn } from '@/lib/utils';

// Only 2 warnings — refined capsule styling with rich semantic colors
export const purchaseLedgerWarningStyles: Record<
  PurchaseLedgerWarning,
  { badge: string; dot: string }
> = {
  [PurchaseLedgerWarning.NO_PO]: {
    badge:
      'border-amber-300/80 bg-amber-50/90 text-amber-800 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300 dark:hover:bg-amber-500/20',
    dot: 'bg-amber-500',
  },
  [PurchaseLedgerWarning.URGENT]: {
    badge:
      'border-rose-300/80 bg-rose-50/90 text-rose-800 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20',
    dot: 'bg-rose-500',
  },
};

type PurchaseLedgerWarningBadgeProps = {
  warning: PurchaseLedgerWarning;
  className?: string;
};

export function PurchaseLedgerWarningBadge({
  warning,
  className,
}: PurchaseLedgerWarningBadgeProps) {
  const { badge } = purchaseLedgerWarningStyles[warning];
  const Icon = warning === PurchaseLedgerWarning.URGENT ? Clock : TriangleAlert;

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span
            className={cn(
              'inline-flex h-5.5 cursor-help items-center gap-1.25 rounded-full border px-2 text-xs leading-none font-medium whitespace-nowrap shadow-2xs transition-colors',
              badge,
              className,
            )}
          >
            <Icon className="size-3 shrink-0" />
            <span>{purchaseLedgerWarningLabels[warning]}</span>
          </span>
        }
      />
      <TooltipContent side="top" className="max-w-xs text-xs">
        {purchaseLedgerWarningDescriptions[warning]}
      </TooltipContent>
    </Tooltip>
  );
}
