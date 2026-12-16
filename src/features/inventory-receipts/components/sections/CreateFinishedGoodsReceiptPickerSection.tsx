import { useField } from '@tanstack/react-form';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { flexRender, useTable } from '@tanstack/react-table';
import { Search } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useDebounceValue } from 'usehooks-ts';
import type { PageSize } from '@/components/shared/composites/Pagination';
import { Pagination } from '@/components/shared/composites/Pagination';
import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { inventoryProductsQueryOptions } from '@/features/inventory-products/api';
import type { InventoryReceiptPickerItem } from '@/features/inventory-receipts/components/composites/CreateInventoryReceiptReturnPickerColumns';
import { buildCreateInventoryReceiptReturnPickerColumns } from '@/features/inventory-receipts/components/composites/CreateInventoryReceiptReturnPickerColumns';
import { createFinishedGoodsReceiptFormDefaultValues } from '@/features/inventory-receipts/schemas/create-finished-goods-receipt.schema';
import type { InventoryReceiptItemFormValue } from '@/features/inventory-receipts/schemas/inventory-receipt-item-form.schema';
import { inventoryReceiptItemDefaultValue } from '@/features/inventory-receipts/schemas/inventory-receipt-item-form.schema';
import { withForm } from '@/hooks/use-app-form';
import { appTableFeatures } from '@/lib/table-features';
import { cn } from '@/lib/utils';

function buildPickedFinishedGoodsItem(
  finishedGood: InventoryReceiptPickerItem,
): InventoryReceiptItemFormValue {
  return {
    ...inventoryReceiptItemDefaultValue,
    itemId: finishedGood.id,
    itemLabel: `${finishedGood.code} — ${finishedGood.name}`,
    itemUnit: finishedGood.unit.name,
  };
}

// Phần ② của form nhập kho thành phẩm — checkbox picker rập khuôn CreateInventoryReceiptOtherPickerSection.tsx,
// nhưng lấy danh sách thành phẩm kèm tồn thực tế (inventory-products) thay vì vật tư.
export const CreateFinishedGoodsReceiptPickerSection = withForm({
  defaultValues: createFinishedGoodsReceiptFormDefaultValues,
  props: { disabled: false },
  render: function Render({ form, disabled }) {
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState<PageSize>(10);
    const [q, setQ] = useState('');
    const [debouncedQ] = useDebounceValue(q, 300);

    const itemsField = useField({ form, name: 'items' });
    const items = itemsField.state.value;

    const finishedGoodsQuery = useQuery({
      ...inventoryProductsQueryOptions({
        page,
        limit: pageSize,
        q: debouncedQ.trim() || undefined,
      }),
      placeholderData: keepPreviousData,
    });

    const toggleRow = useCallback(
      (finishedGood: InventoryReceiptPickerItem) => {
        const index = items.findIndex(
          (item) => item.itemId === finishedGood.id,
        );
        if (index >= 0) {
          itemsField.removeValue(index);
        } else {
          itemsField.pushValue(buildPickedFinishedGoodsItem(finishedGood));
        }
      },
      [items, itemsField],
    );

    const finishedGoods = useMemo(
      () => finishedGoodsQuery.data?.data ?? [],
      [finishedGoodsQuery.data],
    );
    const pagination = finishedGoodsQuery.data?.pagination;
    const pickedIds = useMemo(
      () => new Set(items.map((item) => item.itemId)),
      [items],
    );
    const allChecked =
      finishedGoods.length > 0 &&
      finishedGoods.every((finishedGood) => pickedIds.has(finishedGood.id));

    const toggleAll = useCallback(
      (checked: boolean) => {
        const pageIds = new Set(
          finishedGoods.map((finishedGood) => finishedGood.id),
        );
        itemsField.setValue(
          checked
            ? [
                ...items,
                ...finishedGoods
                  .filter((finishedGood) => !pickedIds.has(finishedGood.id))
                  .map(buildPickedFinishedGoodsItem),
              ]
            : items.filter((item) => !pageIds.has(item.itemId)),
        );
      },
      [finishedGoods, pickedIds, items, itemsField],
    );

    const columns = useMemo(
      () =>
        buildCreateInventoryReceiptReturnPickerColumns({
          pickedIds,
          disabled,
          allChecked,
          itemHeader: 'Thành phẩm',
          onToggleRow: toggleRow,
          onToggleAll: toggleAll,
        }),
      [pickedIds, disabled, allChecked, toggleRow, toggleAll],
    );

    const table = useTable({
      data: finishedGoods,
      columns,
      features: appTableFeatures,
    });

    return (
      <div className="px-4 py-5 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-base font-medium text-foreground">
              ② Chọn thành phẩm
            </h2>
            <p className="text-sm text-muted-foreground">
              Chọn một hoặc nhiều thành phẩm trong danh mục để nhập kho.
            </p>
          </div>
          <span className="text-xs font-medium text-primary">
            Đã chọn {items.length} thành phẩm
          </span>
        </div>

        <div className="mt-4 max-w-sm space-y-1.5">
          <Label
            htmlFor="finished-goods-receipt-picker-search"
            className="text-xs font-medium text-muted-foreground"
          >
            Tìm kiếm
          </Label>
          <div className="relative">
            <Input
              id="finished-goods-receipt-picker-search"
              className="pr-9 text-xs placeholder:text-muted-foreground/75"
              placeholder="Tìm theo tên hoặc mã thành phẩm..."
              value={q}
              disabled={disabled}
              onChange={(event) => {
                setQ(event.target.value);
                setPage(1);
              }}
            />
            <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
          </div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-md border border-dashed border-border/50 bg-card">
          <Table aria-label="Danh sách thành phẩm">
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
                      title={
                        finishedGoodsQuery.isPending
                          ? 'Đang tải...'
                          : 'Không tìm thấy thành phẩm nào'
                      }
                    />
                  </TableCell>
                </TableRow>
              ) : (
                table.getRowModel().rows.map((tableRow) => (
                  <TableRow
                    key={tableRow.original.id}
                    className={cn(
                      'h-14 cursor-pointer bg-card hover:bg-muted/25',
                      pickedIds.has(tableRow.original.id) && 'bg-primary/5',
                    )}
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

        {pagination && (
          <Pagination
            page={pagination.currentPage}
            pageSize={pagination.limit}
            total={pagination.totalRecords}
            onPageChange={setPage}
            onPageSizeChange={(nextPageSize) => {
              setPageSize(nextPageSize);
              setPage(1);
            }}
            disabled={disabled}
            className="mt-3"
          />
        )}
      </div>
    );
  },
});
