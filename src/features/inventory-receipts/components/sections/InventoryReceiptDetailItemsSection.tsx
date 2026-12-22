import { Gallery } from '@solar-icons/react';
import {
  createColumnHelper,
  flexRender,
  useTable,
} from '@tanstack/react-table';
import { AlertTriangle, PackageSearch } from 'lucide-react';
import { useMemo } from 'react';
import { ZoomableImage } from '@/components/shared/composites/ZoomableImage';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { StockQualityBadge } from '@/components/shared/primitives/StockQualityBadge';
import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { CorrectReceiptItemDialog } from '@/features/inventory-receipts/components/composites/CorrectReceiptItemDialog';
import { ReceiptItemCorrectionHistory } from '@/features/inventory-receipts/components/composites/ReceiptItemCorrectionHistory';
import { PurchaseOrderLinks } from '@/features/inventory-receipts/components/primitives/InventoryReceiptTableCells';
import {
  currencySymbols,
  decimalFormatter,
  moneyDecimals,
} from '@/lib/currency';
import { appTableFeatures } from '@/lib/table-features';
import type {
  InventoryReceiptDetail,
  InventoryReceiptItemDetail,
} from '@/lib/types/inventory-receipt.type';
import {
  InventoryReceiptStatus,
  InventoryReceiptType,
  ReceiptStockKind,
} from '@/lib/types/inventory-receipt.type';
import { Currency } from '@/lib/types/order.type';
import { cn, roundDecimal } from '@/lib/utils';

const col = createColumnHelper<
  typeof appTableFeatures,
  InventoryReceiptItemDetail
>();

// Billed by the quoted-unit quantity when the line has one, otherwise by what was kept after IQC.
// Null when the line has no price. Lines that do not come from a PO are in VND.
function calculateLineAmount(item: InventoryReceiptItemDetail) {
  if (item.unitPrice === null) return null;

  const actual =
    item.actualQuantity ??
    Math.max(item.quantity - (item.returnedQuantity ?? 0), 0);
  const billedQuantity =
    item.quotationUnit &&
    item.quotationQuantity !== null &&
    item.quotationQuantity !== undefined
      ? item.quotationQuantity
      : actual;

  return roundDecimal(
    billedQuantity * item.unitPrice,
    moneyDecimals(item.currency ?? Currency.VND),
  );
}

// itemNoun: "vật tư" (stockKind MATERIAL) hay "thành phẩm" (FINISHED_GOODS).
function buildInventoryReceiptDetailItemColumns({
  itemNoun,
  hasQuotation,
  isFinishedGoods,
  correctableReceiptId,
}: {
  itemNoun: string;
  hasQuotation: boolean;
  isFinishedGoods: boolean;
  // Set on a posted purchase receipt: its lines can be corrected.
  correctableReceiptId: string | null;
}) {
  return col.columns([
    col.display({
      id: 'stt',
      header: 'STT',
      meta: {
        headerClassName: 'w-12 text-center',
        cellClassName: 'text-center text-muted-foreground',
      },
      cell: ({ row }) => row.index + 1,
    }),

    col.display({
      id: 'image',
      header: 'Hình ảnh',
      meta: {
        headerClassName: 'w-16 px-2 text-center',
        cellClassName: 'px-2 py-2 text-center',
      },
      cell: ({ row }) => {
        const { image, name } = row.original.item;
        return (
          <div className="mx-auto flex size-10 items-center justify-center overflow-hidden rounded-lg border border-border/60 bg-muted/40">
            {image ? (
              <ZoomableImage image={image} alt={name} />
            ) : (
              <Gallery className="size-4 text-muted-foreground/50" />
            )}
          </div>
        );
      },
    }),

    col.display({
      id: 'purchaseOrder',
      header: 'PO',
      meta: { headerClassName: 'min-w-28' },
      cell: ({ row }) =>
        row.original.purchaseOrder ? (
          <PurchaseOrderLinks purchaseOrders={[row.original.purchaseOrder]} />
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        ),
    }),

    col.display({
      id: 'item',
      header: itemNoun === 'thành phẩm' ? 'Thành phẩm' : 'Vật tư',
      meta: { headerClassName: 'min-w-44' },
      cell: ({ row }) => {
        const { name, code } = row.original.item;
        return (
          <div className="space-y-0.5">
            <p className="font-medium text-foreground">{name}</p>
            <p className="font-mono text-xs text-muted-foreground">{code}</p>
          </div>
        );
      },
    }),

    ...(isFinishedGoods
      ? [
          col.accessor('qualityStatus', {
            header: 'Ngăn',
            meta: { headerClassName: 'min-w-16' },
            cell: ({ getValue }) => <StockQualityBadge status={getValue()} />,
          }),
        ]
      : []),

    col.display({
      id: 'purchaseOrderQuantity',
      header: 'SL đặt (PO)',
      meta: {
        headerClassName: 'min-w-24 px-2 text-right',
        cellClassName: 'px-2 text-right tabular-nums text-muted-foreground',
      },
      cell: ({ row }) => {
        const item = row.original;
        if (!item.purchaseOrderItem) return '—';
        return (
          <div className="space-y-0.5">
            <div>
              <span className="font-medium text-foreground">
                {decimalFormatter.format(item.purchaseOrderItem.quantity)}
              </span>{' '}
              <span className="text-xs text-muted-foreground">
                {item.unit.name}
              </span>
            </div>
            {item.quotationUnit &&
              item.orderedQuotationQuantity !== null &&
              item.orderedQuotationQuantity !== undefined && (
                <div className="text-[11px] text-muted-foreground">
                  ({decimalFormatter.format(item.orderedQuotationQuantity)}{' '}
                  {item.quotationUnit})
                </div>
              )}
          </div>
        );
      },
    }),

    col.display({
      id: 'actualQuantity',
      header: 'SL thực nhập',
      meta: {
        headerClassName: 'min-w-24 px-2 text-right',
        cellClassName: 'px-2 text-right tabular-nums',
      },
      cell: ({ row }) => {
        const item = row.original;
        const returned = item.returnedQuantity ?? 0;
        const actual =
          item.actualQuantity ?? Math.max(item.quantity - returned, 0);
        const hasDifference = returned > 0 || actual !== item.quantity;

        return (
          <div className="space-y-0.5">
            <div>
              <span
                className={cn(
                  'font-semibold',
                  actual === 0 && returned > 0
                    ? 'text-destructive line-through'
                    : 'text-foreground',
                )}
              >
                {decimalFormatter.format(actual)}
              </span>{' '}
              <span className="text-xs text-muted-foreground">
                {item.unit.name}
              </span>
            </div>

            {hasDifference && (
              <div className="flex flex-col items-end gap-0.5 text-[11px]">
                {returned > 0 && (
                  <span className="font-medium text-destructive">
                    Trả NCC: {decimalFormatter.format(returned)}{' '}
                    {item.unit.name}
                  </span>
                )}
                {actual !== item.quantity && (
                  <span className="text-muted-foreground">
                    Giao: {decimalFormatter.format(item.quantity)}
                  </span>
                )}
              </div>
            )}

            <div className="flex flex-col items-end gap-0.5">
              <ReceiptItemCorrectionHistory item={item} />
            </div>

            {correctableReceiptId && item.isPaymentLocked && (
              <p className="text-[11px] text-muted-foreground">
                Đã vào thanh toán
              </p>
            )}

            {correctableReceiptId &&
              item.purchaseOrderItem &&
              !item.isPaymentLocked && (
                <PermissionGate permission="inventory:update">
                  <CorrectReceiptItemDialog
                    receiptId={correctableReceiptId}
                    item={item}
                  />
                </PermissionGate>
              )}
          </div>
        );
      },
    }),

    ...(hasQuotation
      ? [
          col.display({
            id: 'quotationQuantity',
            header: 'Qty BG',
            meta: {
              headerClassName: 'min-w-20 px-2 text-right',
              cellClassName: 'px-2 text-right tabular-nums',
            },
            cell: ({ row }) => {
              const item = row.original;
              if (!item.quotationUnit?.trim()) {
                return <span className="text-muted-foreground">—</span>;
              }
              const actual = item.quotationQuantity;
              const expected = item.orderedQuotationQuantity;
              if (actual === null || actual === undefined) {
                return <span className="text-muted-foreground">—</span>;
              }

              const isShortage =
                expected !== null &&
                expected !== undefined &&
                actual < expected;
              const isExcess =
                expected !== null &&
                expected !== undefined &&
                actual > expected;

              return (
                <div className="space-y-0.5">
                  <div
                    className={cn(
                      'font-semibold',
                      isShortage && 'text-amber-600 dark:text-amber-400',
                      isExcess && 'text-blue-600 dark:text-blue-400',
                      !isShortage && !isExcess && 'text-foreground',
                    )}
                  >
                    {decimalFormatter.format(actual)}
                  </div>
                  {isShortage && (
                    <div className="text-[11px] font-medium text-amber-600 dark:text-amber-400">
                      Hụt {decimalFormatter.format(expected - actual)}
                    </div>
                  )}
                  {isExcess && (
                    <div className="text-[11px] font-medium text-blue-600 dark:text-blue-400">
                      Vượt +{decimalFormatter.format(actual - expected)}
                    </div>
                  )}
                </div>
              );
            },
          }),
          col.accessor((row) => row.quotationUnit || '—', {
            id: 'quotationUnit',
            header: 'ĐVBG',
            meta: {
              headerClassName: 'w-20',
              cellClassName: 'text-muted-foreground',
            },
          }),
        ]
      : []),

    col.accessor('unitPrice', {
      header: 'Đơn giá',
      meta: {
        headerClassName: 'min-w-24 px-2 text-right',
        cellClassName: 'px-2 text-right tabular-nums',
      },
      cell: ({ row, getValue }) => {
        const unitPrice = getValue();
        const symbol = currencySymbols[row.original.currency ?? Currency.VND];
        return unitPrice !== null
          ? `${decimalFormatter.format(unitPrice)} ${symbol}`
          : '—';
      },
    }),

    col.display({
      id: 'lineTotal',
      header: 'Thành tiền',
      meta: {
        headerClassName: 'min-w-24 px-2 text-right',
        cellClassName: 'px-2 text-right tabular-nums font-medium',
      },
      cell: ({ row }) => {
        const amount = calculateLineAmount(row.original);
        const symbol = currencySymbols[row.original.currency ?? Currency.VND];
        const { purchaseOrderItem } = row.original;
        return (
          <div className="space-y-0.5">
            <p>
              {amount !== null
                ? `${decimalFormatter.format(amount)} ${symbol}`
                : '—'}
            </p>
            {/* VAT comes from the PO line and is read-only on the receipt. */}
            {purchaseOrderItem && (
              <p className="text-xs font-normal text-muted-foreground">
                VAT {decimalFormatter.format(purchaseOrderItem.vatPercent)}%
              </p>
            )}
          </div>
        );
      },
    }),

    col.accessor('note', {
      header: 'Ghi chú',
      meta: { headerClassName: 'min-w-24' },
      cell: ({ getValue }) => getValue() ?? '—',
    }),
  ]);
}

type InventoryReceiptDetailItemsSectionProps = {
  inventoryReceipt: InventoryReceiptDetail;
};

export function InventoryReceiptDetailItemsSection({
  inventoryReceipt,
}: InventoryReceiptDetailItemsSectionProps) {
  const isFinishedGoods =
    inventoryReceipt.stockKind === ReceiptStockKind.FINISHED_GOODS;
  const itemNoun = isFinishedGoods ? 'thành phẩm' : 'vật tư';

  const hasQuotation = useMemo(
    () =>
      inventoryReceipt.items.some((item) =>
        Boolean(item.quotationUnit?.trim()),
      ),
    [inventoryReceipt.items],
  );

  let correctableReceiptId: string | null = null;
  if (
    !isFinishedGoods &&
    inventoryReceipt.receiptType === InventoryReceiptType.PURCHASE &&
    inventoryReceipt.status === InventoryReceiptStatus.POSTED
  ) {
    correctableReceiptId = inventoryReceipt.id;
  }

  const columns = useMemo(
    () =>
      buildInventoryReceiptDetailItemColumns({
        itemNoun,
        hasQuotation,
        isFinishedGoods,
        correctableReceiptId,
      }),
    [itemNoun, hasQuotation, isFinishedGoods, correctableReceiptId],
  );

  const table = useTable({
    data: inventoryReceipt.items,
    columns,
    features: appTableFeatures,
  });

  const totalQuantity = inventoryReceipt.items.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );
  const totalReturned = inventoryReceipt.items.reduce(
    (sum, item) => sum + (item.returnedQuantity ?? 0),
    0,
  );
  const totalActual = inventoryReceipt.items.reduce(
    (sum, item) =>
      sum +
      (item.actualQuantity ??
        Math.max(item.quantity - (item.returnedQuantity ?? 0), 0)),
    0,
  );
  // One receipt can collect a VND PO and a USD PO of the same supplier, so never add the two.
  const amountByCurrency = new Map<Currency, number>();
  for (const item of inventoryReceipt.items) {
    const currency = item.currency ?? Currency.VND;
    const amount = calculateLineAmount(item) ?? 0;
    amountByCurrency.set(
      currency,
      (amountByCurrency.get(currency) ?? 0) + amount,
    );
  }
  const totalAmountText = [...amountByCurrency]
    .map(
      ([currency, amount]) =>
        `${decimalFormatter.format(amount)} ${currencySymbols[currency]}`,
    )
    .join(' · ');

  return (
    <div className="border-b border-border not-first:border-t">
      <h3 className="flex items-center gap-2 border-b border-border bg-muted/30 px-4 py-3 text-xs font-medium tracking-wide text-foreground uppercase sm:px-5">
        <PackageSearch className="size-3.5 text-muted-foreground" />
        Danh sách {itemNoun} nhập kho
      </h3>

      {totalReturned > 0 && (
        <div className="flex items-center gap-2 border-b border-destructive/20 bg-destructive/10 px-4 py-2.5 text-xs text-destructive sm:px-5">
          <AlertTriangle className="size-4 shrink-0" />
          <span>
            Phiếu nhập kho này có{' '}
            <strong>{decimalFormatter.format(totalReturned)}</strong> {itemNoun}{' '}
            bị từ chối qua kiểm tra chất lượng (IQC) và đã xuất trả lại nhà cung
            cấp.
          </span>
        </div>
      )}

      {inventoryReceipt.items.length === 0 ? (
        <TableEmpty
          icon={PackageSearch}
          title={`Chưa có ${itemNoun} nào`}
          description={`Phiếu nhập kho này chưa có dòng ${itemNoun} nào.`}
        />
      ) : (
        <Table aria-label={`Danh sách ${itemNoun} nhập kho`}>
          <TableHeader className="[&>tr]:h-12 [&>tr]:hover:bg-muted/45">
            <TableRow>
              {table.getFlatHeaders().map((header) => (
                <TableHead
                  key={header.id}
                  className={header.column.columnDef.meta?.headerClassName}
                >
                  {!header.isPlaceholder &&
                    flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} className="h-14 bg-card hover:bg-muted/25">
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      'py-2',
                      cell.column.columnDef.meta?.cellClassName,
                    )}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {inventoryReceipt.items.length > 0 && (
        <div className="flex flex-wrap items-center justify-end gap-6 border-t border-border bg-muted/20 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-medium tracking-wide text-muted-foreground uppercase">
              Tổng SL giao:
            </span>
            <span className="font-medium text-foreground tabular-nums">
              {decimalFormatter.format(totalQuantity)}
            </span>
          </div>
          {totalReturned > 0 && (
            <div className="flex items-center gap-2 text-xs">
              <span className="font-medium tracking-wide text-destructive uppercase">
                Tổng SL trả NCC:
              </span>
              <span className="font-medium text-destructive tabular-nums">
                {decimalFormatter.format(totalReturned)}
              </span>
            </div>
          )}
          <div className="flex items-center gap-2 text-xs">
            <span className="font-medium tracking-wide text-muted-foreground uppercase">
              Tổng SL thực nhập:
            </span>
            <span className="font-medium text-foreground tabular-nums">
              {decimalFormatter.format(totalActual)}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="font-medium tracking-wide text-muted-foreground uppercase">
              Tổng thành tiền:
            </span>
            <span className="font-medium text-foreground tabular-nums">
              {totalAmountText}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
