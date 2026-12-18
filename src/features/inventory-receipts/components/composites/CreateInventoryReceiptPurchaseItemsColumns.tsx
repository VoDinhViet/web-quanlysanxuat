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
import { decimalFormatter } from '@/lib/currency';
import type { appTableFeatures } from '@/lib/table-features';
import { cn, roundDecimal } from '@/lib/utils';

const inventoryReceiptPurchaseItemColumnHelper = createColumnHelper<
  typeof appTableFeatures,
  InventoryReceiptPurchaseItemValue
>();

export type BuildCreateInventoryReceiptPurchaseItemColumnsArgs = {
  itemsField: AnyFieldApi;
  disabled?: boolean;
  showPurchaseOrder: boolean;
};

// The table shows the searched `filteredItems`, so `row.index` is not the index in `itemsField`:
// every write looks it up by `purchaseOrderItemId`. `row.index` is for display only.
function findItemIndex(
  itemsField: AnyFieldApi,
  purchaseOrderItemId: string,
): number {
  const items: InventoryReceiptPurchaseItemValue[] = itemsField.state.value;
  return items.findIndex(
    (item) => item.purchaseOrderItemId === purchaseOrderItemId,
  );
}

// Step ③ columns; each cell writes into `itemsField` (same idiom as
// PurchaseRequestCreateQuantityColumns.tsx). An over-remaining quantity can be typed but the schema's
// `.refine` blocks submit; the warning under the input is only a hint.
export function buildCreateInventoryReceiptPurchaseItemColumns({
  itemsField,
  disabled,
  showPurchaseOrder,
}: BuildCreateInventoryReceiptPurchaseItemColumnsArgs) {
  const purchaseOrderColumn = inventoryReceiptPurchaseItemColumnHelper.accessor(
    'purchaseOrderCode',
    {
      header: 'PO',
      meta: {
        headerClassName: 'min-w-28',
        cellClassName: 'font-mono text-xs font-medium text-primary',
      },
    },
  );

  return inventoryReceiptPurchaseItemColumnHelper.columns([
    inventoryReceiptPurchaseItemColumnHelper.display({
      id: 'index',
      header: 'STT',
      meta: { headerClassName: 'w-10' },
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.index + 1}</span>
      ),
    }),
    ...(showPurchaseOrder ? [purchaseOrderColumn] : []),
    inventoryReceiptPurchaseItemColumnHelper.display({
      id: 'item',
      header: 'Vật tư',
      meta: { headerClassName: 'min-w-52' },
      cell: ({ row }) => (
        <div className="flex min-w-0 items-center gap-3">
          <ItemImageCell
            image={row.original.itemImage}
            name={row.original.itemName}
          />
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-xs font-medium text-foreground">
              {row.original.itemName}
            </p>
            <p className="truncate font-mono text-xs text-muted-foreground">
              {row.original.itemCode}
            </p>
          </div>
        </div>
      ),
    }),
    inventoryReceiptPurchaseItemColumnHelper.accessor('itemUnit', {
      header: 'ĐVT',
      meta: {
        headerClassName: 'w-16',
        cellClassName: 'text-muted-foreground',
      },
    }),
    inventoryReceiptPurchaseItemColumnHelper.accessor('itemOnHand', {
      header: 'Tồn',
      meta: {
        headerClassName: 'w-20 text-right',
        cellClassName: 'text-right tabular-nums text-muted-foreground',
      },
      cell: ({ getValue }) => decimalFormatter.format(getValue()),
    }),
    inventoryReceiptPurchaseItemColumnHelper.accessor('requestedQuantity', {
      header: 'SL đặt',
      meta: {
        headerClassName: 'w-24 text-right',
        cellClassName: 'text-right tabular-nums text-muted-foreground',
      },
      cell: ({ getValue }) => decimalFormatter.format(getValue()),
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
        cell: ({ getValue }) => decimalFormatter.format(getValue()),
      },
    ),
    inventoryReceiptPurchaseItemColumnHelper.display({
      id: 'quantity',
      header: 'SL nhận lần này',
      meta: { headerClassName: 'w-32 text-right whitespace-normal' },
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
              min={0.0001}
              disabled={disabled}
              onValueChange={(value) => {
                const index = findItemIndex(
                  itemsField,
                  item.purchaseOrderItemId,
                );
                if (index >= 0) {
                  const orderedQuantity = item.quotationUnit?.trim()
                    ? item.orderedQuotationQuantity
                    : null;
                  const autoQuotationQty =
                    orderedQuantity != null &&
                    item.requestedQuantity > 0 &&
                    value !== undefined
                      ? roundDecimal(
                          (orderedQuantity * value) / item.requestedQuantity,
                        )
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
                Vượt SL còn lại ({decimalFormatter.format(maxAllowed)})
              </p>
            )}
          </div>
        );
      },
    }),
    inventoryReceiptPurchaseItemColumnHelper.display({
      id: 'quotationQuantity',
      header: 'SL báo giá',
      meta: { headerClassName: 'min-w-32 text-right' },
      cell: ({ row }) => {
        const item = row.original;
        if (!item.quotationUnit?.trim()) {
          return <div className="text-right text-muted-foreground">—</div>;
        }

        const orderedQuantity = item.orderedQuotationQuantity;
        const actualQty = item.quotationQuantity;
        const expectedQty =
          orderedQuantity != null &&
          item.requestedQuantity > 0 &&
          item.quantity !== undefined
            ? roundDecimal(
                (orderedQuantity * item.quantity) / item.requestedQuantity,
              )
            : undefined;

        const isShortage =
          expectedQty !== undefined &&
          actualQty !== undefined &&
          actualQty < expectedQty;
        const isExcess =
          expectedQty !== undefined &&
          actualQty !== undefined &&
          actualQty > expectedQty;

        return (
          <div>
            <div className="flex items-center gap-2">
              <NumericCellInput
                value={item.quotationQuantity}
                min={0.0001}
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
              <span className="shrink-0 text-xs text-muted-foreground">
                {item.quotationUnit}
              </span>
            </div>
            {isShortage && (
              <p className="mt-1 text-right text-[11px] font-medium text-amber-600 dark:text-amber-400">
                Hụt {decimalFormatter.format(expectedQty - actualQty)}{' '}
                {item.quotationUnit}
              </p>
            )}
            {isExcess && (
              <p className="mt-1 text-right text-[11px] font-medium text-blue-600 dark:text-blue-400">
                Vượt +{decimalFormatter.format(actualQty - expectedQty)}{' '}
                {item.quotationUnit}
              </p>
            )}
          </div>
        );
      },
    }),
    inventoryReceiptPurchaseItemColumnHelper.display({
      id: 'note',
      header: 'Ghi chú',
      meta: { headerClassName: 'min-w-28' },
      cell: ({ row }) => {
        const item = row.original;
        const inputId = `inventory-receipt-purchase-note-${item.purchaseOrderItemId}`;
        return (
          <>
            <label htmlFor={inputId} className="sr-only">
              Ghi chú — {item.itemCode} {item.itemName}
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
      header: () => <span className="sr-only">Thao tác</span>,
      meta: {
        headerClassName: 'w-12 text-center',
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
