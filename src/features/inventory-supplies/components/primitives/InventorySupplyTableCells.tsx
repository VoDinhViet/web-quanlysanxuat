import { Gallery } from '@solar-icons/react';
import { ZoomableImage } from '@/components/shared/composites/ZoomableImage';
import type { SupplyInventoryItem } from '@/lib/types/inventory-supply.type';
import { cn } from '@/lib/utils';

const numberFormatter = new Intl.NumberFormat('vi-VN');

// Local twin of inventory-products' ProductImageCell (features don't import each other's
// components) — but with the real signed-URL path (`resolveFileUrl` + `@unpic/react`'s `Image`),
// not that one's mock raw `<img>`. Standalone "Ảnh" column now — used to be fused into the "Vật
// tư" cell alongside code/name.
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

// Local twin of inventory-products' QuantityCell — same 4 variants (`available` turns rose/bold
// when negative; the others are a flat color per column). Kept local rather than imported for the
// same cross-feature-isolation reason as SupplyImageCell above.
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
      {numberFormatter.format(value)}
    </span>
  );
}
