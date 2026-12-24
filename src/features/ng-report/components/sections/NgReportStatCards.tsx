import { Skeleton } from '@/components/ui/skeleton';
import { ngStatTiles } from '@/features/ng-report/constants/ng-stat-tiles';
import { decimalFormatter } from '@/lib/currency';
import type { NgSummary } from '@/lib/types/ng-summary.type';
import { cn, formatPercent } from '@/lib/utils';

type NgReportStatCardsProps = {
  totals: NgSummary['totals'] | undefined;
  isPending: boolean;
  isFetching: boolean;
};

const gridClassName = 'grid grid-cols-2 gap-3 lg:grid-cols-4';

export function NgReportStatCards({
  totals,
  isPending,
  isFetching,
}: NgReportStatCardsProps) {
  if (isPending) {
    return (
      <div className={gridClassName}>
        {ngStatTiles.map((tile) => (
          <div
            key={tile.label}
            className="flex items-center gap-3 rounded-lg bg-card p-4 shadow-card"
          >
            <Skeleton className="size-10 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-6 w-10" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (totals === undefined) return null;

  return (
    <div
      className={cn(
        gridClassName,
        'transition-opacity',
        isFetching && 'opacity-50',
      )}
    >
      {ngStatTiles.map((tile) => (
        <div
          key={tile.label}
          className="flex items-center gap-3 rounded-lg bg-card p-4 shadow-card"
        >
          <div
            className={cn(
              'flex size-10 shrink-0 items-center justify-center rounded-xl',
              tile.iconClassName,
            )}
          >
            <tile.icon className="size-5" aria-hidden />
          </div>

          <div className="min-w-0">
            <p className="text-xs leading-tight font-medium text-muted-foreground">
              {tile.label}
            </p>
            <p className="flex flex-wrap items-baseline gap-x-1.5 text-2xl font-semibold text-foreground tabular-nums">
              {decimalFormatter.format(totals[tile.quantityKey])}
              {tile.hasShare && (
                <span className="text-xs font-normal text-muted-foreground">
                  ({formatPercent(totals[tile.quantityKey], totals.totalNgQty)})
                </span>
              )}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
