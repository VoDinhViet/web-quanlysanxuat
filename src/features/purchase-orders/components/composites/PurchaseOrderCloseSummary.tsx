import { currencyUnitLabels, decimalFormatter } from '@/lib/currency';
import type { Currency } from '@/lib/types/order.type';

type PurchaseOrderCloseSummaryProps = {
  originalAmount: number;
  closedAmount: number;
  currency: Currency;
  shortCount: number;
};

export function PurchaseOrderCloseSummary({
  originalAmount,
  closedAmount,
  currency,
  shortCount,
}: PurchaseOrderCloseSummaryProps) {
  return (
    <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
      <div className="flex gap-1.5">
        <dt className="text-muted-foreground">Đặt ban đầu</dt>
        <dd className="font-medium tabular-nums">
          {decimalFormatter.format(originalAmount)}{' '}
          {currencyUnitLabels[currency]}
        </dd>
      </div>
      <div className="flex gap-1.5">
        <dt className="text-muted-foreground">Chốt theo đã nhập</dt>
        <dd className="font-medium tabular-nums">
          {decimalFormatter.format(closedAmount)} {currencyUnitLabels[currency]}
        </dd>
      </div>
      <div className="flex gap-1.5">
        <dt className="text-muted-foreground">Phần thiếu</dt>
        <dd className="font-medium text-destructive tabular-nums">
          {shortCount} dòng
        </dd>
      </div>
    </dl>
  );
}
