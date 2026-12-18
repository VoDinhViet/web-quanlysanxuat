import { Gallery } from '@solar-icons/react';
import { createColumnHelper } from '@tanstack/react-table';
import { ZoomableImage } from '@/components/shared/composites/ZoomableImage';
import { factorFormatter } from '@/lib/currency';
import type { appTableFeatures } from '@/lib/table-features';
import type { ItemIssue } from '@/lib/types/item.type';

const col = createColumnHelper<typeof appTableFeatures, ItemIssue>();

export const itemIssueColumns = col.columns([
  col.display({
    id: 'index',
    header: '#',
    cell: ({ row }) => row.index + 1,
    meta: {
      headerClassName: 'w-12 text-center',
      cellClassName: 'text-center text-muted-foreground',
    },
  }),
  col.display({
    id: 'supply',
    header: 'Vật tư',
    meta: { headerClassName: 'w-full min-w-52' },
    cell: ({ row }) => {
      const supply = row.original;
      const image =
        typeof supply.image === 'string' ? { url: supply.image } : supply.image;

      return (
        <div className="flex min-w-0 items-center gap-3 py-1">
          <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/60 bg-muted/40">
            {image ? (
              <ZoomableImage image={image} alt={supply.name} />
            ) : (
              <Gallery className="size-4 text-muted-foreground/50" />
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-foreground">
              {supply.name}
            </p>
            <p className="truncate font-mono text-xs text-muted-foreground">
              {supply.code}
            </p>
          </div>
        </div>
      );
    },
  }),
  col.accessor((row) => row.unit.name, {
    id: 'unit',
    header: 'ĐVT',
    meta: { headerClassName: 'min-w-16 whitespace-nowrap' },
  }),
  col.accessor('purchasedQty', {
    header: 'Mua',
    meta: {
      headerClassName: 'min-w-20 text-right',
      cellClassName: 'text-right tabular-nums',
    },
    cell: ({ getValue }) => {
      const quantity = getValue();
      return quantity > 0 ? (
        factorFormatter.format(quantity)
      ) : (
        <span className="text-muted-foreground/60">—</span>
      );
    },
  }),
  col.accessor('partnerSuppliedQty', {
    header: 'Khách cấp',
    meta: {
      headerClassName: 'min-w-20 whitespace-nowrap text-right',
      cellClassName: 'text-right tabular-nums',
    },
    cell: ({ getValue }) => {
      const quantity = getValue();
      return quantity > 0 ? (
        factorFormatter.format(quantity)
      ) : (
        <span className="text-muted-foreground/60">—</span>
      );
    },
  }),
  col.accessor('requiredQty', {
    header: 'Tổng',
    meta: {
      headerClassName: 'min-w-20 text-right',
      cellClassName: 'text-right font-semibold tabular-nums text-foreground',
    },
    cell: ({ getValue }) => factorFormatter.format(getValue()),
  }),
]);
