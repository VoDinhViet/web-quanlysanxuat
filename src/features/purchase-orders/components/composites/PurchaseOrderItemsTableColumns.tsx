import { createColumnHelper } from '@tanstack/react-table';

import { PurchaseOrderItemProductCell } from '@/features/purchase-orders/components/primitives/PurchaseOrderItemProductCell';
import { PurchaseOrderItemVatPercentCell } from '@/features/purchase-orders/components/primitives/PurchaseOrderItemVatPercentCell';
import { currencySymbols, decimalFormatter } from '@/lib/currency';
import type { appTableFeatures } from '@/lib/table-features';
import type { Currency } from '@/lib/types/order.type';
import type { PurchaseOrderItemDetail } from '@/lib/types/purchase-order.type';
import { cn } from '@/lib/utils';

const purchaseOrderItemColumnHelper = createColumnHelper<
  typeof appTableFeatures,
  PurchaseOrderItemDetail
>();

type BuildPurchaseOrderItemColumnsArgs = {
  currency: Currency;
  // Only the VAT rate is editable; quantity and unit price follow the quotation.
  editable: boolean;
};

export function buildPurchaseOrderItemColumns({
  currency,
  editable,
}: BuildPurchaseOrderItemColumnsArgs) {
  const symbol = currencySymbols[currency];

  return purchaseOrderItemColumnHelper.columns([
    // Cột 1: STT
    purchaseOrderItemColumnHelper.display({
      id: 'index',
      header: 'STT',
      cell: ({ row }) => row.index + 1,
      meta: {
        headerClassName: 'w-12 text-center text-xs',
        cellClassName: 'text-center text-xs text-muted-foreground',
      },
    }),

    // Cột 2: Vật tư & Nguồn yêu cầu (ảnh + tên + mã vật tư + mã PR + ngày cần + ghi chú)
    purchaseOrderItemColumnHelper.display({
      id: 'product',
      header: 'Vật tư & Nguồn yêu cầu',
      meta: {
        headerClassName: 'min-w-[200px] text-xs',
        cellClassName: 'py-2.5',
      },
      cell: ({ row }) => <PurchaseOrderItemProductCell item={row.original} />,
    }),

    // Cột 3: Số lượng đặt & Tiến độ giao nhận (2 tầng thông tin gộp SL đặt, ĐVT NCC, đã nhận, còn lại)
    purchaseOrderItemColumnHelper.display({
      id: 'quantityAndProgress',
      header: 'Số lượng & Giao nhận',
      meta: {
        headerClassName: 'px-2 w-44 text-right text-xs',
        cellClassName: 'px-2 text-right py-2.5',
      },
      cell: ({ row }) => {
        const item = row.original;
        const itemUnit = item.purchaseRequestItem.item.unit.name;
        const hasQuotation = Boolean(item.quotationUnit?.trim());

        const requested = item.purchaseRequestItem.quantity;
        const ordered = item.quantity;
        const received = item.receivedQuantity;
        const remaining = Math.max(ordered - received, 0);
        const isCompleted = received >= ordered && ordered > 0;
        const isExcess = received > ordered;
        const isShortage = received > 0 && received < ordered;

        return (
          <div className="space-y-1">
            {/* Tầng 1: Số lượng đặt (theo ĐVT gốc và ĐVT NCC nếu có) */}
            <div className="flex items-baseline justify-end gap-1.5 tabular-nums">
              <span className="text-xs font-semibold text-foreground">
                {decimalFormatter.format(ordered)} {itemUnit}
              </span>
              {hasQuotation && (
                <span className="text-[11px] font-medium text-muted-foreground">
                  ({decimalFormatter.format(item.quotationQuantity ?? 0)}{' '}
                  {item.quotationUnit})
                </span>
              )}
            </div>

            {/* Tầng 2: Tiến độ giao nhận + Cảnh báo màu sắc */}
            <div className="flex flex-col items-end gap-0.5 text-[11px] tabular-nums">
              <div className="flex items-center gap-1.5">
                <span
                  className={cn(
                    'font-semibold',
                    isExcess
                      ? 'text-blue-600 dark:text-blue-400'
                      : isCompleted
                        ? 'text-success'
                        : isShortage
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-muted-foreground',
                  )}
                >
                  {received === 0
                    ? 'Chưa nhận'
                    : `Nhận: ${decimalFormatter.format(received)}`}
                </span>
                {remaining > 0 && (
                  <>
                    <span className="text-muted-foreground/40">•</span>
                    <span className="font-medium text-foreground">
                      Còn: {decimalFormatter.format(remaining)}
                    </span>
                  </>
                )}
              </div>

              {requested !== ordered && (
                <span className="text-muted-foreground/75">
                  (Yêu cầu gốc: {decimalFormatter.format(requested)} {itemUnit})
                </span>
              )}
            </div>
          </div>
        );
      },
    }),

    // Cột 4: Đơn giá PO & Quy cách (2 tầng thông tin)
    purchaseOrderItemColumnHelper.display({
      id: 'unitPriceAndSpec',
      header: 'Đơn giá & Quy cách',
      meta: {
        headerClassName: 'px-2 w-36 text-xs text-right',
        cellClassName: 'px-2 text-right py-2.5',
      },
      cell: ({ row }) => {
        const item = row.original;
        const unitPrice = item.unitPrice;
        const itemUnit = item.purchaseRequestItem.item.unit.name;
        const isSupplierUnit =
          Boolean(item.quotationUnit?.trim()) &&
          item.quotationUnit?.trim().toLowerCase() !==
            itemUnit.trim().toLowerCase();
        const quoteUnit = item.quotationUnit || itemUnit;

        return (
          <div className="space-y-0.5">
            {/* Tầng 1: Đơn giá kèm ĐVT áp dụng */}
            <p className="text-xs font-semibold text-foreground tabular-nums">
              {unitPrice !== null ? (
                <>
                  <span>
                    {decimalFormatter.format(unitPrice)} {symbol}
                  </span>
                  <span className="ml-1 text-[11px] font-normal text-muted-foreground">
                    / {quoteUnit}
                  </span>
                </>
              ) : (
                '—'
              )}
            </p>

            {/* Tầng 2: Phân định ĐVT của NCC hay ĐVT gốc */}
            <p className="text-[11px] tabular-nums">
              {isSupplierUnit ? (
                <span className="inline-flex items-center gap-1 font-medium text-amber-600 dark:text-amber-400">
                  <span>Theo ĐVT NCC:</span>
                  <strong>
                    {decimalFormatter.format(item.quotationQuantity ?? 0)}{' '}
                    {item.quotationUnit}
                  </strong>
                </span>
              ) : (
                <span className="text-muted-foreground">
                  Theo ĐVT gốc: {decimalFormatter.format(item.quantity)}{' '}
                  {itemUnit}
                </span>
              )}
            </p>
          </div>
        );
      },
    }),

    // Cột 5: Thành tiền quy đổi & Diễn giải cơ sở quy đổi
    purchaseOrderItemColumnHelper.display({
      id: 'lineTotal',
      header: 'Thành tiền quy đổi',
      meta: {
        headerClassName: 'px-2 w-36 text-xs text-right',
        cellClassName: 'px-2 text-right py-2.5',
      },
      cell: ({ row }) => {
        const item = row.original;
        if (item.unitPrice === null) {
          return <span className="text-xs text-muted-foreground">—</span>;
        }

        const itemUnit = item.purchaseRequestItem.item.unit.name;
        const isSupplierUnit =
          Boolean(item.quotationUnit?.trim()) &&
          item.quotationUnit?.trim().toLowerCase() !==
            itemUnit.trim().toLowerCase();

        const effectiveQty = item.quotationQuantity ?? item.quantity;
        const quoteUnit = item.quotationUnit || itemUnit;

        return (
          <div className="space-y-0.5">
            {/* Tầng 1: Tổng tiền nổi bật */}
            <p className="text-xs font-bold text-primary tabular-nums">
              {decimalFormatter.format(item.lineTotal)} {symbol}
            </p>

            {/* Tầng 2: Diễn giải quy đổi chi tiết */}
            {isSupplierUnit ? (
              <div className="space-y-0.2 text-[10.5px] tabular-nums">
                <p className="text-muted-foreground">
                  = {decimalFormatter.format(item.unitPrice)} ×{' '}
                  {decimalFormatter.format(effectiveQty)} {quoteUnit}
                </p>
                <p className="font-medium text-amber-600 dark:text-amber-400">
                  (Quy đổi cho {decimalFormatter.format(item.quantity)}{' '}
                  {itemUnit} gốc)
                </p>
              </div>
            ) : (
              <div className="text-[10.5px] tabular-nums">
                <p className="text-muted-foreground">
                  = {decimalFormatter.format(item.unitPrice)} ×{' '}
                  {decimalFormatter.format(effectiveQty)} {itemUnit}
                </p>
                <p className="text-muted-foreground/75">(Dựa trên ĐVT gốc)</p>
              </div>
            )}
          </div>
        );
      },
    }),

    // Columns 6-7: line VAT (rate and amount) and the line amount with VAT
    purchaseOrderItemColumnHelper.display({
      id: 'vat',
      header: 'Thuế VAT',
      meta: {
        headerClassName: 'px-2 w-28 text-right text-xs',
        cellClassName: 'px-2 text-right py-2.5',
      },
      cell: ({ row }) => (
        <div className="flex flex-col items-end gap-1">
          <PurchaseOrderItemVatPercentCell
            key={row.original.vatPercent}
            purchaseOrderItemId={row.original.id}
            itemName={row.original.purchaseRequestItem.item.name}
            vatPercent={row.original.vatPercent}
            editable={editable}
          />
          <p className="text-xs text-muted-foreground tabular-nums">
            {decimalFormatter.format(row.original.vatAmount)} {symbol}
          </p>
        </div>
      ),
    }),
    purchaseOrderItemColumnHelper.display({
      id: 'amountWithVat',
      header: 'Sau thuế',
      meta: {
        headerClassName: 'px-2 w-28 text-right text-xs',
        cellClassName: 'px-2 text-right text-xs font-semibold tabular-nums',
      },
      cell: ({ row }) =>
        `${decimalFormatter.format(row.original.amountWithVat)} ${symbol}`,
    }),
  ]);
}
