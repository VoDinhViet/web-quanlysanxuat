import { createColumnHelper } from '@tanstack/react-table';

import { currencySymbols, decimalFormatter } from '@/lib/currency';
import type { appTableFeatures } from '@/lib/table-features';
import type { Currency } from '@/lib/types/order.type';
import type { PaymentRequestItem } from '@/lib/types/payment-request.type';
import { cn } from '@/lib/utils';

const col = createColumnHelper<typeof appTableFeatures, PaymentRequestItem>();

// Number columns share the tight padding of the purchase order items table so the row fits the
// page's main column.
const amountColumnMeta = {
  headerClassName: 'px-2 text-right text-xs',
  cellClassName: 'px-2 py-2.5 text-right text-xs tabular-nums',
};

export function buildPaymentRequestItemColumns(currency: Currency) {
  const symbol = currencySymbols[currency];

  return col.columns([
    col.display({
      id: 'stt',
      header: 'STT',
      meta: {
        headerClassName: 'w-10 px-2 text-center text-xs',
        cellClassName: 'px-2 text-center text-xs text-muted-foreground',
      },
      cell: ({ row }) => row.index + 1,
    }),

    col.display({
      id: 'item',
      header: 'Vật tư / Hàng hóa',
      meta: {
        headerClassName: 'min-w-40 text-xs',
        cellClassName: 'py-2.5 text-xs whitespace-normal',
      },
      cell: ({ row }) => (
        <div className="space-y-0.5">
          <p className="font-medium text-foreground">
            {row.original.supplyName}
          </p>
          <p className="font-mono text-muted-foreground">
            {row.original.supplyCode}
          </p>
        </div>
      ),
    }),

    col.display({
      id: 'quantity',
      header: 'SL nhập / đặt',
      meta: amountColumnMeta,
      cell: ({ row }) => <QuantityCell item={row.original} />,
    }),

    col.display({
      id: 'unitPrice',
      header: 'Đơn giá',
      meta: amountColumnMeta,
      cell: ({ row }) => (
        <div className="space-y-0.5">
          <p className="font-medium text-foreground">
            {decimalFormatter.format(row.original.unitPrice)} {symbol}
          </p>
          <p className="text-muted-foreground">
            / {row.original.quotationUnit || row.original.unit}
          </p>
        </div>
      ),
    }),

    col.display({
      id: 'lineTotal',
      header: 'Thành tiền',
      meta: amountColumnMeta,
      cell: ({ row }) => (
        <span className="font-semibold text-primary">
          {decimalFormatter.format(row.original.lineTotal)} {symbol}
        </span>
      ),
    }),

    col.display({
      id: 'vat',
      header: 'Thuế VAT',
      meta: amountColumnMeta,
      cell: ({ row }) => (
        <div className="space-y-0.5">
          <p className="font-medium text-foreground">
            {decimalFormatter.format(row.original.vatPercent)}%
          </p>
          <p className="text-muted-foreground">
            {decimalFormatter.format(row.original.vatAmount)} {symbol}
          </p>
        </div>
      ),
    }),

    col.display({
      id: 'amountWithVat',
      header: 'Sau thuế',
      meta: amountColumnMeta,
      cell: ({ row }) => (
        <span className="font-semibold text-foreground">
          {decimalFormatter.format(row.original.amountWithVat)} {symbol}
        </span>
      ),
    }),
  ]);
}

type QuantityCellProps = {
  item: PaymentRequestItem;
};

// Received over ordered, plus the quoted unit (which the amount is billed in) when there is one.
function QuantityCell({ item }: QuantityCellProps) {
  const isShortage = item.receivedQty < item.orderedQty;
  const received = item.receivedQuotationQty;
  const ordered = item.orderedQuotationQty;
  const quotedDifference =
    received != null && ordered != null ? received - ordered : 0;

  return (
    <div className="space-y-0.5">
      <p>
        <span
          className={cn(
            'font-semibold',
            isShortage ? 'text-destructive' : 'text-foreground',
          )}
        >
          {decimalFormatter.format(item.receivedQty)}
        </span>
        <span className="text-muted-foreground">
          {' '}
          / {decimalFormatter.format(item.orderedQty)} {item.unit}
        </span>
      </p>
      {item.quotationUnit?.trim() && received != null && (
        <p className="text-muted-foreground">
          Tính tiền: {decimalFormatter.format(received)} {item.quotationUnit}
        </p>
      )}
      {quotedDifference !== 0 && (
        <p
          className={cn(
            'font-medium',
            quotedDifference < 0
              ? 'text-amber-600 dark:text-amber-400'
              : 'text-blue-600 dark:text-blue-400',
          )}
        >
          {quotedDifference < 0 ? 'Hụt ' : 'Vượt +'}
          {decimalFormatter.format(Math.abs(quotedDifference))}
        </p>
      )}
    </div>
  );
}
