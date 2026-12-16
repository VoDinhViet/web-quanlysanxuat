import { decimalFormatter } from '@/lib/currency';
import type { OrderDetail, OrderItem } from '@/lib/types/order.type';
import { cn, roundDecimal } from '@/lib/utils';

type StatTile = {
  label: string;
  value: string;
  subtitle: string | null;
  toneClassName: string;
};

type OrderDetailStatTilesProps = {
  order: OrderDetail;
  items: OrderItem[];
};

// A single row of 4 flat tinted boxes beside the meta grid in
// OrderDetailSummaryCard. "Đã giao"/"Còn lại" derive from each line's real
// `issuedQty` (see OrderItem in order.type.ts) — the delivered share of
// order.subtotal (goods only, pre-VAT/shipping) is applied to order.totalVnd
// so the 2 value tiles still sum to "Tổng giá trị" exactly.
export function OrderDetailStatTiles({
  order,
  items,
}: OrderDetailStatTilesProps) {
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

  const issuedSubtotal = items.reduce(
    (sum, item) =>
      sum + item.issuedQty * item.unitPrice * (1 - item.discountPercent / 100),
    0,
  );
  const issuedPercent =
    order.subtotal > 0
      ? Math.round((issuedSubtotal / order.subtotal) * 100)
      : 0;
  const issuedVnd = roundDecimal((order.totalVnd * issuedPercent) / 100, 2);
  const remainingVnd = order.totalVnd - issuedVnd;

  const tiles: StatTile[] = [
    {
      label: 'Tổng giá trị',
      value: `${decimalFormatter.format(order.totalVnd)} VND`,
      subtitle: null,
      toneClassName: 'bg-muted/50 text-foreground',
    },
    {
      label: 'Đã giao',
      value: `${decimalFormatter.format(issuedVnd)} VND`,
      subtitle: `${decimalFormatter.format(issuedPercent)}%`,
      toneClassName: 'bg-success/10 text-success',
    },
    {
      label: 'Còn lại',
      value: `${decimalFormatter.format(remainingVnd)} VND`,
      subtitle: `${decimalFormatter.format(100 - issuedPercent)}%`,
      toneClassName:
        remainingVnd < 0
          ? 'bg-destructive/10 text-destructive'
          : 'bg-warning/10 text-warning',
    },
    {
      label: 'Số lượng',
      value: `${decimalFormatter.format(totalQuantity)} SP`,
      subtitle: null,
      toneClassName: 'bg-muted/50 text-foreground',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {tiles.map((tile) => (
        <div
          key={tile.label}
          className={cn('rounded-lg p-3', tile.toneClassName)}
        >
          <p className="truncate text-xs font-medium tracking-wide uppercase opacity-80">
            {tile.label}
          </p>
          <p className="mt-1 truncate text-lg font-semibold">{tile.value}</p>
          {tile.subtitle ? (
            <p className="text-xs opacity-70">{tile.subtitle}</p>
          ) : null}
        </div>
      ))}
    </div>
  );
}
