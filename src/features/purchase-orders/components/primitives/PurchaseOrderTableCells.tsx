import { Eye } from 'lucide-react';

import { LinkButton } from '@/components/ui/button';
import { currencySymbols, decimalFormatter } from '@/lib/currency';
import type { Currency } from '@/lib/types/order.type';

// Renders the first source code + a "+N" suffix for the rest — a PO can gather lines from
// several PRs at once (see PurchaseOrderSourceRef in purchase-order.type.ts), so a single-code
// cell would silently drop data.
type PurchaseOrderSourceCellProps = {
  codes: string[];
};

export function PurchaseOrderSourceCell({
  codes,
}: PurchaseOrderSourceCellProps) {
  if (codes.length === 0) {
    return <span className="text-xs text-muted-foreground">—</span>;
  }

  return (
    <span className="font-mono text-xs font-medium text-primary">
      {codes[0]}
      {codes.length > 1 && (
        <span className="ml-1 font-sans font-normal text-muted-foreground">
          +{codes.length - 1}
        </span>
      )}
    </span>
  );
}

type PurchaseOrderAmountCellProps = {
  value: number;
  currency: Currency;
};

export function PurchaseOrderAmountCell({
  value,
  currency,
}: PurchaseOrderAmountCellProps) {
  return (
    <span className="font-medium text-foreground tabular-nums">
      {decimalFormatter.format(value)} {currencySymbols[currency]}
    </span>
  );
}

type PurchaseOrderActionsCellProps = {
  purchaseOrderId: string;
};

// "Xem chi tiết" now has a real route — see PurchaseOrderDetailPage.
export function PurchaseOrderActionsCell({
  purchaseOrderId,
}: PurchaseOrderActionsCellProps) {
  return (
    <div className="flex items-center justify-center">
      <LinkButton
        to="/manage/purchase-orders/$purchaseOrderId"
        params={{ purchaseOrderId }}
        variant="outline"
        size="icon-sm"
        className="bg-card text-muted-foreground"
        aria-label="Xem chi tiết"
      >
        <Eye className="size-3.5" />
      </LinkButton>
    </div>
  );
}
