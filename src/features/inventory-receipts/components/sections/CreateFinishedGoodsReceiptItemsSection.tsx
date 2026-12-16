import { useField } from '@tanstack/react-form';
import { flexRender, useTable } from '@tanstack/react-table';
import { useMemo } from 'react';
import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
import { FieldError } from '@/components/ui/field';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { buildCreateInventoryReceiptReturnItemColumns } from '@/features/inventory-receipts/components/composites/CreateInventoryReceiptReturnItemsColumns';
import { createFinishedGoodsReceiptFormDefaultValues } from '@/features/inventory-receipts/schemas/create-finished-goods-receipt.schema';
import { withForm } from '@/hooks/use-app-form';
import { appTableFeatures } from '@/lib/table-features';

const quantityFormatter = new Intl.NumberFormat('vi-VN');

// Phần ③ — nhập số lượng nhập + ghi chú cho các thành phẩm đã chọn ở phần ②
// (CreateFinishedGoodsReceiptPickerSection.tsx), cùng khuôn CreateInventoryReceiptReturnItemsSection.tsx.
export const CreateFinishedGoodsReceiptItemsSection = withForm({
  defaultValues: createFinishedGoodsReceiptFormDefaultValues,
  props: { disabled: false },
  render: function Render({ form, disabled }) {
    const itemsField = useField({ form, name: 'items' });
    const items = itemsField.state.value;

    const columns = useMemo(
      () =>
        buildCreateInventoryReceiptReturnItemColumns({
          itemsField,
          disabled,
          itemHeader: 'Thành phẩm',
        }),
      [itemsField, disabled],
    );

    const table = useTable({
      data: items,
      columns,
      features: appTableFeatures,
    });

    const totalQuantity = items.reduce(
      (sum, item) => sum + (item.quantity ?? 0),
      0,
    );

    return (
      <div className="px-4 py-5 sm:px-5">
        <div>
          <h2 className="font-heading text-base font-medium text-foreground">
            ③ Nhập số lượng
          </h2>
          <p className="text-sm text-muted-foreground">
            Nhập số lượng nhập kho cho từng thành phẩm đã chọn.
          </p>
        </div>

        <div className="mt-4 overflow-hidden rounded-md border border-border/50 bg-card">
          <Table aria-label="Danh sách thành phẩm nhập">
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
              {table.getRowModel().rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columns.length}>
                    <TableEmpty
                      colSpan={columns.length}
                      title="Chưa chọn thành phẩm nào"
                      description="Chọn thành phẩm ở phần ② phía trên."
                    />
                  </TableCell>
                </TableRow>
              ) : (
                table.getRowModel().rows.map((tableRow) => (
                  <TableRow
                    key={tableRow.original.itemId}
                    className="h-16 bg-card hover:bg-muted/25"
                  >
                    {tableRow.getVisibleCells().map((cell) => (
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
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {itemsField.state.meta.isTouched && (
          <FieldError errors={itemsField.state.meta.errors} className="mt-2" />
        )}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>Tổng số dòng: {items.length}</span>
          <span>
            Tổng số lượng:{' '}
            <span className="font-medium text-foreground tabular-nums">
              {quantityFormatter.format(totalQuantity)}
            </span>
          </span>
        </div>
      </div>
    );
  },
});
