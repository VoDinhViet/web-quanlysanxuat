import { Link } from '@tanstack/react-router';

import { RoutePermissionGate } from '@/components/shared/primitives/RoutePermissionGate';
import { decimalFormatter } from '@/lib/currency';
import type { ProductLedgerEntry } from '@/lib/types/product-ledger.type';
import {
  productLedgerMovementTypeLabels,
  resolveProductLedgerMovementType,
} from '@/lib/types/product-ledger.type';
import { cn } from '@/lib/utils';

export function InventoryProductLedgerReferenceCell({
  entry,
}: {
  entry: ProductLedgerEntry;
}) {
  const codeClassName = 'font-mono text-xs font-medium text-primary';

  if (entry.inventoryReceipt) {
    return (
      <RoutePermissionGate
        route="/manage/finished-goods-receipts/$inventoryReceiptId"
        fallback={
          <span className={codeClassName}>{entry.inventoryReceipt.code}</span>
        }
      >
        <Link
          to="/manage/finished-goods-receipts/$inventoryReceiptId"
          params={{ inventoryReceiptId: entry.inventoryReceipt.id }}
          className={cn(codeClassName, 'hover:underline')}
        >
          {entry.inventoryReceipt.code}
        </Link>
      </RoutePermissionGate>
    );
  }

  if (entry.inventoryIssue) {
    return <span className={codeClassName}>{entry.inventoryIssue.code}</span>;
  }

  return <span className="text-xs text-muted-foreground">—</span>;
}

export function InventoryProductLedgerDescriptionCell({
  entry,
}: {
  entry: ProductLedgerEntry;
}) {
  const movementType = resolveProductLedgerMovementType(entry);
  const refParts = [
    entry.productionJob ? `Job ${entry.productionJob.code}` : null,
    entry.order ? `Đơn ${entry.order.code}` : null,
    entry.outboundOrder ? `DO ${entry.outboundOrder.code}` : null,
    entry.note,
  ].filter((part): part is string => Boolean(part));

  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-foreground">
        {productLedgerMovementTypeLabels[movementType]}
      </span>
      {refParts.length > 0 && (
        <span className="text-xs text-muted-foreground">
          {refParts.join(' · ')}
        </span>
      )}
    </div>
  );
}

type InventoryProductLedgerQuantityCellProps = {
  value: number;
  tone: 'in' | 'out';
};

export function InventoryProductLedgerQuantityCell({
  value,
  tone,
}: InventoryProductLedgerQuantityCellProps) {
  return (
    <span
      className={cn(
        'font-medium tabular-nums',
        tone === 'in' ? 'text-success' : 'text-destructive',
      )}
    >
      {decimalFormatter.format(Math.abs(value))}
    </span>
  );
}

export function InventoryProductLedgerBalanceCell({
  value,
}: {
  value: number;
}) {
  return (
    <span className="font-medium text-foreground tabular-nums">
      {decimalFormatter.format(value)}
    </span>
  );
}
