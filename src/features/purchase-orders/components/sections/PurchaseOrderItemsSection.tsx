import { flexRender, useTable } from '@tanstack/react-table';
import { Box, PackageSearch } from 'lucide-react';
import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { TableEmpty } from '@/components/shared/primitives/TableEmpty';

import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { buildPurchaseOrderItemColumns } from '@/features/purchase-orders/components/composites/PurchaseOrderItemsTableColumns';
import {
  currencySymbols,
  decimalFormatter,
  moneyDecimals,
} from '@/lib/currency';
import { appTableFeatures } from '@/lib/table-features';
import type { PurchaseOrderDetail } from '@/lib/types/purchase-order.type';
import { roundDecimal } from '@/lib/utils';

type PurchaseOrderItemsSectionProps = {
  purchaseOrder: PurchaseOrderDetail;
  editable: boolean;
  // Khối thanh toán (PurchaseOrderCostsSection) nằm dưới bảng, trong cùng thẻ.
  children?: ReactNode;
};

// Thẻ "Chi tiết vật tư" cùng khuôn OrderDetailItemsCard: icon + tiêu đề font-heading, bảng trong
// khung viền có dòng "Tổng cộng" ở chân, khối thanh toán bên dưới. No pagination — a PO's line
// count is small and comes back in one response.
export function PurchaseOrderItemsSection({
  purchaseOrder,
  editable,
  children,
}: PurchaseOrderItemsSectionProps) {
  const columns = useMemo(
    () =>
      buildPurchaseOrderItemColumns({
        currency: purchaseOrder.currency,
        editable,
      }),
    [purchaseOrder.currency, editable],
  );

  // BE không orderBy items — sắp theo mã vật tư (rồi mã PR) để các dòng cùng vật tư (tách từ
  // cùng 1 dòng RFQ gộp) đứng cạnh nhau, thay vì rải rác theo thứ tự BE trả về.
  const items = useMemo(
    () =>
      [...purchaseOrder.items].sort((a, b) => {
        const itemCodeCompare = a.purchaseRequestItem.item.code.localeCompare(
          b.purchaseRequestItem.item.code,
        );
        if (itemCodeCompare !== 0) return itemCodeCompare;

        return a.purchaseRequestItem.purchaseRequest.code.localeCompare(
          b.purchaseRequestItem.purchaseRequest.code,
        );
      }),
    [purchaseOrder.items],
  );

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalReceived = items.reduce(
    (sum, item) => sum + item.receivedQuantity,
    0,
  );
  const totalRemaining = Math.max(totalQuantity - totalReceived, 0);
  const symbol = currencySymbols[purchaseOrder.currency];

  const table = useTable({
    data: items,
    columns,
    features: appTableFeatures,
  });

  return (
    <section className="h-fit overflow-hidden rounded-lg bg-card shadow-card">
      <div className="flex items-center gap-2 border-b border-border/60 px-4 py-3.5 font-heading text-base font-medium tracking-tight text-foreground sm:px-5">
        <Box className="size-4 text-muted-foreground" />
        Chi tiết vật tư ({items.length})
      </div>

      <div className="p-4 sm:p-5">
        {items.length === 0 ? (
          <TableEmpty
            icon={PackageSearch}
            title="Chưa có vật tư nào"
            description="Đơn đặt hàng NCC này chưa có dòng vật tư nào."
          />
        ) : (
          <div className="space-y-4">
            <div className="overflow-x-auto rounded-md border border-border/50 bg-card">
              <Table aria-label="Chi tiết vật tư">
                <TableHeader className="[&>tr]:h-12 [&>tr]:hover:bg-muted/45">
                  <TableRow>
                    {table.getFlatHeaders().map((header) => (
                      <TableHead
                        key={header.id}
                        className={
                          header.column.columnDef.meta?.headerClassName
                        }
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
                    <TableRow
                      key={row.id}
                      className="h-14 bg-card hover:bg-muted/25"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className={cell.column.columnDef.meta?.cellClassName}
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
                <TableFooter>
                  <TableRow className="h-12 bg-muted/30 font-medium">
                    <TableCell
                      colSpan={2}
                      className="text-xs font-medium text-foreground"
                    >
                      Tổng cộng
                    </TableCell>
                    <TableCell className="px-2 py-2 text-right tabular-nums">
                      <div className="space-y-0.5">
                        <p className="text-xs font-semibold text-foreground">
                          Đặt: {decimalFormatter.format(totalQuantity)}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          Nhận: {decimalFormatter.format(totalReceived)} • Còn:{' '}
                          {decimalFormatter.format(totalRemaining)}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell />
                    <TableCell className="px-2 text-right text-sm font-bold text-primary tabular-nums">
                      {decimalFormatter.format(purchaseOrder.subtotal)} {symbol}
                    </TableCell>
                    <TableCell className="px-2 text-right text-xs tabular-nums">
                      {decimalFormatter.format(purchaseOrder.vatAmount)}{' '}
                      {symbol}
                    </TableCell>
                    <TableCell className="px-2 text-right text-sm font-bold tabular-nums">
                      {decimalFormatter.format(
                        roundDecimal(
                          purchaseOrder.subtotal + purchaseOrder.vatAmount,
                          moneyDecimals(purchaseOrder.currency),
                        ),
                      )}{' '}
                      {symbol}
                    </TableCell>
                  </TableRow>
                </TableFooter>
              </Table>
            </div>

            {children}
          </div>
        )}
      </div>
    </section>
  );
}
