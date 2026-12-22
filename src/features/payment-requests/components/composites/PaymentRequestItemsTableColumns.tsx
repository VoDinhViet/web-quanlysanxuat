import { Link } from '@tanstack/react-router';
import { createColumnHelper } from '@tanstack/react-table';

import { Badge } from '@/components/ui/badge';
import { PaymentRequestItemQuantityCell } from '@/features/payment-requests/components/composites/PaymentRequestItemQuantityCell';
import { RemovePaymentRequestItemButton } from '@/features/payment-requests/components/composites/RemovePaymentRequestItemButton';

import { currencySymbols, decimalFormatter } from '@/lib/currency';
import type { appTableFeatures } from '@/lib/table-features';
import type { Currency } from '@/lib/types/order.type';
import type { PaymentRequestItem } from '@/lib/types/payment-request.type';
import { PaymentRequestItemType } from '@/lib/types/payment-request.type';

const col = createColumnHelper<typeof appTableFeatures, PaymentRequestItem>();

// Number columns share the tight padding of the purchase order items table so the row fits the
// page's main column.
const amountColumnMeta = {
  headerClassName: 'px-2 text-right text-xs',
  cellClassName: 'px-2 py-2.5 text-right text-xs tabular-nums',
};

type BuildPaymentRequestItemColumnsOptions = {
  paymentRequestId: string;
  currency: Currency;
  editable: boolean;
};

export function buildPaymentRequestItemColumns({
  paymentRequestId,
  currency,
  editable,
}: BuildPaymentRequestItemColumnsOptions) {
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
      id: 'receipt',
      header: 'Phiếu nhập',
      meta: {
        headerClassName: 'px-2 text-xs',
        cellClassName: 'px-2 py-2.5 text-xs',
      },
      cell: ({ row }) => (
        <div className="space-y-0.5">
          {row.original.inventoryReceiptId && (
            <Link
              to="/manage/inventory-receipts/$inventoryReceiptId"
              params={{ inventoryReceiptId: row.original.inventoryReceiptId }}
              className="font-mono font-medium text-primary hover:underline"
            >
              {row.original.receiptCode}
            </Link>
          )}
          <p className="font-mono text-muted-foreground">
            {row.original.purchaseOrderCode}
          </p>
        </div>
      ),
    }),

    col.display({
      id: 'item',
      header: 'Vật tư / Hàng hóa',
      meta: {
        headerClassName: 'min-w-32 px-2 text-xs',
        cellClassName: 'px-2 py-2.5 text-xs whitespace-normal',
      },
      cell: ({ row }) => (
        <div className="space-y-0.5">
          <p className="font-medium text-foreground">
            {row.original.supplyName}
          </p>
          <p className="font-mono text-muted-foreground">
            {row.original.supplyCode}
          </p>
          {row.original.itemType === PaymentRequestItemType.SUPPLIER_RETURN && (
            <Badge variant="outline" className="text-warning">
              Trừ hàng trả NCC
            </Badge>
          )}
          {row.original.itemType ===
            PaymentRequestItemType.RECEIPT_CORRECTION && (
            <Badge variant="outline" className="text-warning">
              Trừ do điều chỉnh SL nhập
            </Badge>
          )}
          {row.original.itemType === PaymentRequestItemType.RECEIPT &&
            row.original.isCorrected && (
              <Badge variant="outline">Kho đã điều chỉnh</Badge>
            )}
        </div>
      ),
    }),

    col.display({
      id: 'quantity',
      header: 'SL đợt này',
      meta: amountColumnMeta,
      cell: ({ row }) => {
        const {
          id,
          itemType,
          billedQuantity,
          unbilledQuantity,
          supplyName,
          unit,
          quotationUnit,
        } = row.original;
        const isEditableLine =
          editable && itemType === PaymentRequestItemType.RECEIPT;

        return (
          <div className="space-y-0.5">
            {isEditableLine && (
              <PaymentRequestItemQuantityCell
                paymentRequestId={paymentRequestId}
                itemId={id}
                billedQuantity={billedQuantity ?? 0}
                unbilledQuantity={unbilledQuantity ?? 0}
                supplyName={supplyName ?? ''}
              />
            )}
            {!isEditableLine && (
              <p className="font-semibold text-foreground">
                {decimalFormatter.format(billedQuantity ?? 0)}
              </p>
            )}
            <p className="text-muted-foreground">{quotationUnit || unit}</p>
          </div>
        );
      },
    }),

    col.display({
      id: 'unitPrice',
      header: 'Đơn giá',
      meta: amountColumnMeta,
      cell: ({ row }) => (
        <div className="space-y-0.5">
          <p className="font-medium text-foreground">
            {decimalFormatter.format(row.original.unitPrice ?? 0)} {symbol}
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
            {decimalFormatter.format(row.original.vatPercent ?? 0)}%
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

    ...(editable
      ? [
          col.display({
            id: 'actions',
            header: '',
            meta: {
              headerClassName: 'w-10 px-1',
              cellClassName: 'px-1 text-right',
            },
            cell: ({ row }) => {
              if (row.original.itemType !== PaymentRequestItemType.RECEIPT)
                return null;
              return (
                <RemovePaymentRequestItemButton
                  paymentRequestId={paymentRequestId}
                  itemId={row.original.id}
                  supplyName={row.original.supplyName ?? ''}
                />
              );
            },
          }),
        ]
      : []),
  ]);
}
