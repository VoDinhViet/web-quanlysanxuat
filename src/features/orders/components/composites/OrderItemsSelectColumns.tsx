import { Gallery } from '@solar-icons/react';
import { createColumnHelper } from '@tanstack/react-table';
import { Info } from 'lucide-react';
import { ZoomableImage } from '@/components/shared/composites/ZoomableImage';

import { Checkbox } from '@/components/ui/checkbox';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { decimalFormatter } from '@/lib/currency';
import type { appTableFeatures } from '@/lib/table-features';
import type { ProductInventoryItem } from '@/lib/types/inventory-product.type';

function ColumnHeaderWithHint({
  label,
  hint,
}: {
  label: string;
  hint: string;
}) {
  return (
    <span className="inline-flex items-center gap-1">
      {label}
      <Tooltip>
        <TooltipTrigger
          render={
            <Info className="size-3 shrink-0 cursor-help text-muted-foreground/70" />
          }
        />
        <TooltipContent>{hint}</TooltipContent>
      </Tooltip>
    </span>
  );
}

export type SelectableProduct = ProductInventoryItem & {
  isSelected: boolean;
};

function ProductThumbnail({ product }: { product: ProductInventoryItem }) {
  if (!product.image) {
    return <Gallery className="size-5 text-muted-foreground/50" />;
  }
  return <ZoomableImage image={product.image} alt={product.name} />;
}

const orderItemsSelectColumnHelper = createColumnHelper<
  typeof appTableFeatures,
  SelectableProduct
>();

type BuildOrderItemsSelectColumnsArgs = {
  allChecked: boolean;
  onToggleRow: (row: ProductInventoryItem) => void;
  onToggleAll: (checked: boolean) => void;
};

export function buildOrderItemsSelectColumns({
  allChecked,
  onToggleRow,
  onToggleAll,
}: BuildOrderItemsSelectColumnsArgs) {
  return orderItemsSelectColumnHelper.columns([
    orderItemsSelectColumnHelper.display({
      id: 'select',
      header: () => (
        <Checkbox
          checked={allChecked}
          onCheckedChange={onToggleAll}
          aria-label="Chọn tất cả trang này"
        />
      ),
      meta: {
        headerClassName:
          'w-14 min-w-14 px-2 text-center [&:has([role=checkbox])]:px-2',
        cellClassName:
          'w-14 min-w-14 px-2 text-center [&:has([role=checkbox])]:px-2',
      },
      cell: ({ row }) => (
        <Checkbox
          checked={row.original.isSelected}
          onCheckedChange={() => onToggleRow(row.original)}
          aria-label={`Chọn ${row.original.name}`}
        />
      ),
    }),
    orderItemsSelectColumnHelper.display({
      id: 'product',
      header: 'Sản phẩm',
      meta: { headerClassName: 'min-w-72' },
      cell: ({ row }) => {
        const product = row.original;

        return (
          <div className="flex min-w-0 items-center gap-3 py-1.5">
            <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/60 bg-muted/40">
              <ProductThumbnail product={product} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-foreground">
                {product.name}
              </p>
              <p className="truncate font-mono text-xs text-muted-foreground">
                {product.code}
              </p>
            </div>
          </div>
        );
      },
    }),
    orderItemsSelectColumnHelper.accessor('revision', {
      header: 'Rev',
      meta: {
        headerClassName: 'min-w-16 text-center',
        cellClassName: 'text-center font-mono text-xs',
      },
      cell: ({ getValue }) => getValue() || '—',
    }),
    orderItemsSelectColumnHelper.accessor((row) => row.unit.name, {
      id: 'unit',
      header: 'ĐVT',
      meta: {
        headerClassName: 'min-w-16 text-center',
        cellClassName: 'text-center',
      },
    }),
    orderItemsSelectColumnHelper.accessor('onHand', {
      header: () => (
        <ColumnHeaderWithHint
          label="Tồn kho"
          hint="Tồn thực tế: Σ nhập − Σ xuất trên các phiếu chưa xoá."
        />
      ),
      meta: {
        headerClassName: 'min-w-20 text-right',
        cellClassName: 'text-right tabular-nums',
      },
      cell: ({ getValue }) => decimalFormatter.format(getValue()),
    }),
    orderItemsSelectColumnHelper.accessor('reserved', {
      header: () => (
        <ColumnHeaderWithHint
          label="Đã giữ"
          hint="Tổng SL các lệnh xuất hàng (DO) đang chờ duyệt/chờ giao."
        />
      ),
      meta: {
        headerClassName: 'min-w-20 text-right',
        cellClassName: 'text-right tabular-nums text-muted-foreground',
      },
      cell: ({ getValue }) => decimalFormatter.format(getValue()),
    }),
    orderItemsSelectColumnHelper.accessor('available', {
      header: () => (
        <ColumnHeaderWithHint
          label="Khả dụng"
          hint="Tồn kho trừ Đã giữ và nhu cầu đơn hàng mở khác. Chỉ để tham khảo, có thể âm."
        />
      ),
      meta: { headerClassName: 'min-w-20 text-right' },
      cell: ({ getValue }) => {
        const value = getValue();
        return (
          <span
            className={
              value < 0
                ? 'text-right text-xs text-destructive tabular-nums'
                : 'text-right text-xs font-medium text-foreground tabular-nums'
            }
          >
            {decimalFormatter.format(value)}
          </span>
        );
      },
    }),
  ]);
}
