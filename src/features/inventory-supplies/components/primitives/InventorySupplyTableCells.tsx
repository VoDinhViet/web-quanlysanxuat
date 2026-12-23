import { Gallery } from '@solar-icons/react';
import { ZoomableImage } from '@/components/shared/composites/ZoomableImage';
import { decimalFormatter } from '@/lib/currency';
import type { SupplyInventoryItem } from '@/lib/types/inventory-supply.type';
import { cn } from '@/lib/utils';

export function SupplyImageCell({ item }: { item: SupplyInventoryItem }) {
  return (
    <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border/60 bg-muted/40">
      {item.image ? (
        <ZoomableImage image={item.image} alt={item.name} />
      ) : (
        <Gallery className="size-4 text-muted-foreground/50" />
      )}
    </div>
  );
}

type SupplyQuantityCellVariant = 'blue' | 'orange' | 'green' | 'available';

export function SupplyQuantityCell({
  value,
  variant,
}: {
  value: number;
  variant: SupplyQuantityCellVariant;
}) {
  const colorClassName =
    variant === 'blue'
      ? 'text-blue-600 dark:text-blue-400 font-medium'
      : variant === 'orange'
        ? 'text-amber-600 dark:text-amber-400 font-medium'
        : variant === 'green'
          ? 'text-emerald-600 dark:text-emerald-400 font-medium'
          : value < 0
            ? 'text-rose-600 dark:text-rose-400 font-semibold'
            : 'text-foreground font-medium';

  return (
    <span className={cn('text-xs tabular-nums', colorClassName)}>
      {decimalFormatter.format(value)}
    </span>
  );
}
