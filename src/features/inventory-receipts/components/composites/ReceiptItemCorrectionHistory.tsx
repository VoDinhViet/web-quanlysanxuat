import { format, parseISO } from 'date-fns';
import { ArrowDown, ArrowUp, PencilLine } from 'lucide-react';

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { decimalFormatter } from '@/lib/currency';
import { vnZone } from '@/lib/time';
import type { InventoryReceiptItemDetail } from '@/lib/types/inventory-receipt.type';
import { cn, roundDecimal } from '@/lib/utils';

type QuantityChangeLabelProps = {
  delta: number;
  unitName: string;
};

// Says in words, colour and arrow whether a quantity went up or down.
export function QuantityChangeLabel({
  delta,
  unitName,
}: QuantityChangeLabelProps) {
  // Only the quoted-unit quantity changed, or the corrections cancel each other out.
  let Icon = PencilLine;
  let text = 'Đã sửa';
  let tone = 'text-muted-foreground';
  if (delta < 0) {
    Icon = ArrowDown;
    text = `Giảm ${decimalFormatter.format(-delta)} ${unitName}`;
    tone = 'text-amber-600 dark:text-amber-400';
  }
  if (delta > 0) {
    Icon = ArrowUp;
    text = `Tăng ${decimalFormatter.format(delta)} ${unitName}`;
    tone = 'text-blue-600 dark:text-blue-400';
  }

  return (
    <span className={cn('inline-flex items-center gap-1 font-medium', tone)}>
      <Icon className="size-3" />
      {text}
    </span>
  );
}

type ReceiptItemCorrectionHistoryProps = {
  item: InventoryReceiptItemDetail;
};

// One short label in the cell; who, when and why stay behind it.
export function ReceiptItemCorrectionHistory({
  item,
}: ReceiptItemCorrectionHistoryProps) {
  const corrections = item.corrections ?? [];
  if (corrections.length === 0) return null;

  const totalDelta = roundDecimal(
    corrections.reduce(
      (total, correction) => total + correction.quantityDelta,
      0,
    ),
  );
  // The line holds the current quantity, so start from what it was before every correction.
  let quantity = roundDecimal(item.quantity - totalDelta);
  const entries = corrections.map((correction) => {
    const before = quantity;
    quantity = roundDecimal(before + correction.quantityDelta);
    return { ...correction, before, after: quantity };
  });

  return (
    <Popover>
      <PopoverTrigger
        render={
          <button
            type="button"
            className="cursor-pointer text-[11px] underline decoration-dotted underline-offset-4"
          >
            <QuantityChangeLabel delta={totalDelta} unitName={item.unit.name} />
          </button>
        }
      />
      <PopoverContent
        align="end"
        className="max-h-72 w-72 overflow-y-auto text-xs whitespace-normal"
      >
        <p className="font-medium text-foreground">Lịch sử điều chỉnh</p>
        <ul className="divide-y divide-border">
          {entries.map((entry) => (
            <li key={entry.id} className="space-y-1 py-2 first:pt-0 last:pb-0">
              <div className="flex items-center justify-between gap-3">
                <QuantityChangeLabel
                  delta={entry.quantityDelta}
                  unitName={item.unit.name}
                />
                <span className="tabular-nums text-muted-foreground">
                  {decimalFormatter.format(entry.before)} →{' '}
                  {decimalFormatter.format(entry.after)}
                </span>
              </div>
              <p className="text-foreground">{entry.reason}</p>
              <p className="text-[11px] text-muted-foreground">
                {entry.createdByName ?? '—'} ·{' '}
                {format(
                  parseISO(entry.createdAt, { in: vnZone }),
                  'dd/MM/yyyy HH:mm',
                )}
              </p>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
