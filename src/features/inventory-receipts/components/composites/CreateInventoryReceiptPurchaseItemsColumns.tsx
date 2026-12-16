import { TrashBinTrash } from '@solar-icons/react';
import type { AnyFieldApi } from '@tanstack/react-form';
import { createColumnHelper } from '@tanstack/react-table';
import { ItemImageCell } from '@/components/shared/primitives/ItemImageCell';
import { NumericCellInput } from '@/components/shared/primitives/NumericCellInput';
import { TableTextCellInput } from '@/components/shared/primitives/TableTextCellInput';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { InventoryReceiptPurchaseItemValue } from '@/features/inventory-receipts/schemas/create-inventory-receipt-purchase.schema';
import type { appTableFeatures } from '@/lib/table-features';
import { cn } from '@/lib/utils';

const quantityFormatter = new Intl.NumberFormat('vi-VN');

const inventoryReceiptPurchaseItemColumnHelper = createColumnHelper<
  typeof appTableFeatures,
  InventoryReceiptPurchaseItemValue
>();

export type BuildCreateInventoryReceiptPurchaseItemColumnsArgs = {
  itemsField: AnyFieldApi;
  disabled?: boolean;
};

// Bảng được feed `filteredItems` (ô tìm kiếm ở section), nên `row.index` KHÔNG còn là index
// trong `itemsField` — mọi ô ghi phải tra lại index thật theo `purchaseOrderItemId` qua helper
// này. `row.index` giờ chỉ dùng để hiển thị (STT/nhãn "Bỏ dòng N").
function findItemIndex(
  itemsField: AnyFieldApi,
  purchaseOrderItemId: string,
): number {
  const items: InventoryReceiptPurchaseItemValue[] = itemsField.state.value;
  return items.findIndex(
    (item) => item.purchaseOrderItemId === purchaseOrderItemId,
  );
}

// Own useReactTable columns cho bước ③ — mỗi ô ghi trực tiếp vào `itemsField` qua
// `findItemIndex`, cùng idiom PurchaseRequestCreateQuantityColumns.tsx. SL nhận vượt
// SL còn lại vẫn gõ được (không khoá phím) nhưng bị chặn ở submit qua schema's `.refine` — dòng cảnh
// báo dưới ô chỉ là gợi ý tức thời, không phải nguồn validate duy nhất.
export function buildCreateInventoryReceiptPurchaseItemColumns({
  itemsField,
  disabled,
}: BuildCreateInventoryReceiptPurchaseItemColumnsArgs) {
  return inventoryReceiptPurchaseItemColumnHelper.columns([
    inventoryReceiptPurchaseItemColumnHelper.display({
      id: 'index',
      header: 'STT',
      meta: { headerClassName: 'w-10' },
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.index + 1}</span>
      ),
    }),
    inventoryReceiptPurchaseItemColumnHelper.accessor('purchaseOrderCode', {
      header: 'PO',
      meta: {
        headerClassName: 'min-w-28',
        cellClassName: 'font-mono text-xs font-medium text-primary',
      },
    }),
    inventoryReceiptPurchaseItemColumnHelper.display({
      id: 'image',
      header: 'Ảnh',
      meta: { headerClassName: 'w-16 text-center' },
      cell: ({ row }) => (
        <ItemImageCell
          image={row.original.itemImage}
          name={row.original.itemLabel}
        />
      ),
    }),
    inventoryReceiptPurchaseItemColumnHelper.accessor('itemLabel', {
      header: 'Vật tư',
      meta: { cellClassName: 'font-medium text-foreground' },
    }),
    inventoryReceiptPurchaseItemColumnHelper.accessor('itemUnit', {
      header: 'ĐVT',
      meta: {
        headerClassName: 'w-16',
        cellClassName: 'text-muted-foreground',
      },
    }),
    inventoryReceiptPurchaseItemColumnHelper.accessor('itemOnHand', {
      header: 'Tồn thực tế',
      meta: {
        headerClassName: 'w-28 text-right',
        cellClassName: 'text-right tabular-nums text-muted-foreground',
      },
      cell: ({ getValue }) => quantityFormatter.format(getValue()),
    }),
    inventoryReceiptPurchaseItemColumnHelper.accessor('requestedQuantity', {
      header: 'SL đặt',
      meta: {
        headerClassName: 'w-24 text-right',
        cellClassName: 'text-right tabular-nums text-muted-foreground',
      },
      cell: ({ getValue }) => quantityFormatter.format(getValue()),
    }),
    inventoryReceiptPurchaseItemColumnHelper.accessor(
      (row) => row.remainingQuantity ?? row.requestedQuantity,
      {
        id: 'remainingQuantity',
        header: 'Còn lại',
        meta: {
          headerClassName: 'w-24 text-right',
          cellClassName: 'text-right tabular-nums font-medium text-foreground',
        },
        cell: ({ getValue }) => quantityFormatter.format(getValue()),
      },
    ),
    inventoryReceiptPurchaseItemColumnHelper.display({
      id: 'quantity',
      header: 'SL nhận lần này',
      meta: { headerClassName: 'w-36 text-right' },
      cell: ({ row }) => {
        const item = row.original;
        const maxAllowed =
          item.remainingQuantity !== undefined && item.remainingQuantity > 0
            ? item.remainingQuantity
            : item.requestedQuantity;
        const exceedsRemaining = (item.quantity ?? 0) > maxAllowed;

        return (
          <div>
            <NumericCellInput
              value={item.quantity}
              min={0.001}
              disabled={disabled}
              onValueChange={(value) => {
                const index = findItemIndex(
                  itemsField,
                  item.purchaseOrderItemId,
                );
                if (index >= 0) {
                  const hasQuote =
                    Boolean(item.quotationUnit?.trim()) &&
                    item.orderedQuotationQuantity !== null &&
                    item.orderedQuotationQuantity !== undefined &&
                    item.requestedQuantity > 0;
                  const autoQuotationQty =
                    hasQuote && value !== undefined
                      ? Math.round(
                          ((item.orderedQuotationQuantity! * value) /
                            item.requestedQuantity) *
                            1000,
                        ) / 1000
                      : item.quotationQuantity;

                  itemsField.replaceValue(index, {
                    ...item,
                    quantity: value,
                    quotationQuantity: autoQuotationQty,
                  });
                }
              }}
            />
            {exceedsRemaining && (
              <p className="mt-1 text-right text-xs text-destructive">
                Vượt SL còn lại ({quantityFormatter.format(maxAllowed)})
              </p>
            )}
          </div>
        );
      },
    }),
    inventoryReceiptPurchaseItemColumnHelper.display({
      id: 'quotationQuantity',
      header: 'Qty BG',
      meta: { headerClassName: 'min-w-40 text-right' },
      cell: ({ row }) => {
        const item = row.original;
        if (!item.quotationUnit?.trim()) {
          return <div className="text-right text-muted-foreground">—</div>;
        }

        const hasQuote =
          item.orderedQuotationQuantity !== null &&
          item.orderedQuotationQuantity !== undefined &&
          item.requestedQuantity > 0;
        const expectedQty =
          hasQuote && item.quantity !== undefined
            ? Math.round(
                ((item.orderedQuotationQuantity! * item.quantity) /
                  item.requestedQuantity) *
                  1000,
              ) / 1000
            : undefined;

        const isShortage =
          expectedQty !== undefined &&
          item.quotationQuantity !== undefined &&
          item.quotationQuantity < expectedQty;
        const isExcess =
          expectedQty !== undefined &&
          item.quotationQuantity !== undefined &&
          item.quotationQuantity > expectedQty;

        return (
          <div>
            <NumericCellInput
              value={item.quotationQuantity}
              min={0.001}
              disabled={disabled}
              placeholder="0"
              className={cn(
                isShortage &&
                  'border-amber-500/80 font-semibold text-amber-600 focus-visible:ring-amber-500/40 dark:text-amber-400',
                isExcess &&
                  'border-blue-500/80 text-blue-600 focus-visible:ring-blue-500/40 dark:text-blue-400',
              )}
              onValueChange={(value) => {
                const index = findItemIndex(
                  itemsField,
                  item.purchaseOrderItemId,
                );
                if (index >= 0) {
                  itemsField.replaceValue(index, {
                    ...item,
                    quotationQuantity: value,
                  });
                }
              }}
            />
            {isShortage && (
              <p className="mt-1 text-right text-[11px] font-medium text-amber-600 dark:text-amber-400">
                Hụt{' '}
                {quantityFormatter.format(
                  expectedQty - item.quotationQuantity!,
                )}{' '}
                {item.quotationUnit}
              </p>
            )}
            {isExcess && (
              <p className="mt-1 text-right text-[11px] font-medium text-blue-600 dark:text-blue-400">
                Vượt +
                {quantityFormatter.format(
                  item.quotationQuantity! - expectedQty,
                )}{' '}
                {item.quotationUnit}
              </p>
            )}
          </div>
        );
      },
    }),
    inventoryReceiptPurchaseItemColumnHelper.accessor(
      (row) => row.quotationUnit || '—',
      {
        id: 'quotationUnit',
        header: 'ĐVBG',
        meta: {
          headerClassName: 'w-20',
          cellClassName: 'text-muted-foreground',
        },
      },
    ),
    inventoryReceiptPurchaseItemColumnHelper.display({
      id: 'note',
      header: 'Ghi chú',
      meta: { headerClassName: 'w-48' },
      cell: ({ row }) => {
        const item = row.original;
        const inputId = `inventory-receipt-purchase-note-${item.purchaseOrderItemId}`;
        return (
          <>
            <label htmlFor={inputId} className="sr-only">
              Ghi chú — {item.itemLabel}
            </label>
            <TableTextCellInput
              id={inputId}
              value={item.note}
              placeholder="Ghi chú (nếu có)"
              disabled={disabled}
              onValueChange={(value) => {
                const index = findItemIndex(
                  itemsField,
                  item.purchaseOrderItemId,
                );
                if (index >= 0) {
                  itemsField.replaceValue(index, { ...item, note: value });
                }
              }}
            />
          </>
        );
      },
    }),
    inventoryReceiptPurchaseItemColumnHelper.display({
      id: 'actions',
      header: 'Thao tác',
      meta: {
        headerClassName: 'w-14 text-center',
        cellClassName: 'text-center',
      },
      cell: ({ row }) => (
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label={`Bỏ dòng ${row.index + 1}`}
                className="text-muted-foreground hover:border-destructive/30 hover:text-destructive"
                disabled={disabled}
                onClick={() => {
                  const index = findItemIndex(
                    itemsField,
                    row.original.purchaseOrderItemId,
                  );
                  if (index >= 0) {
                    itemsField.removeValue(index);
                  }
                }}
              >
                <TrashBinTrash className="size-3.5" />
              </Button>
            }
          />
          <TooltipContent>{`Bỏ dòng ${row.index + 1}`}</TooltipContent>
        </Tooltip>
      ),
    }),
  ]);
}
