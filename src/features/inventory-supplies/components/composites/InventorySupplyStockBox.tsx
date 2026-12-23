import { decimalFormatter } from '@/lib/currency';
import type { SupplyInventoryItem } from '@/lib/types/inventory-supply.type';
import { cn } from '@/lib/utils';

type InventorySupplyStockBoxProps = {
  item: SupplyInventoryItem;
};

export function InventorySupplyStockBox({
  item,
}: InventorySupplyStockBoxProps) {
  const exportable = item.onHand - item.reserved;

  const stockRows = [
    { label: 'Tồn thực tế', value: item.onHand, emphasis: false },
    { label: 'Đã giữ', value: item.reserved, emphasis: true },
    { label: 'Có thể xuất', value: exportable, emphasis: false },
  ];

  return (
    <dl className="flex flex-col justify-center gap-3 self-stretch border-t border-border pt-4 text-sm lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
      {stockRows.map((stockRow) => (
        <div
          key={stockRow.label}
          className="flex items-center justify-between gap-2"
        >
          <dt
            className={cn(
              'text-muted-foreground',
              stockRow.emphasis && 'font-semibold text-foreground',
            )}
          >
            {stockRow.label}
          </dt>
          <dd
            className={cn(
              'font-medium text-foreground tabular-nums',
              stockRow.emphasis && 'font-semibold text-info-ink',
              stockRow.value < 0 && 'text-destructive',
            )}
          >
            {decimalFormatter.format(stockRow.value)} {item.unit.name}
          </dd>
        </div>
      ))}
    </dl>
  );
}
