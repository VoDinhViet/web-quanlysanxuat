import { useField } from '@tanstack/react-form';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { flexRender, useTable } from '@tanstack/react-table';
import { Search } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useDebounceValue } from 'usehooks-ts';
import { ComboboxField } from '@/components/shared/composites/ComboboxField';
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
import { useGetBusinessPartnerOptions } from '@/features/business-partners/api';
import { buildPurchaseRequestSupplyPickerColumns } from '@/features/purchase-requests/components/composites/PurchaseRequestCreateSupplyPickerColumns';
import { createPurchaseRequestFormDefaultValues } from '@/features/purchase-requests/schemas/create-purchase-request.schema';
import type { PurchaseRequestItemFormValue } from '@/features/purchase-requests/schemas/purchase-request-item-form.schema';
import { suppliesQueryOptions } from '@/features/supplies/api';
import { withForm } from '@/hooks/use-app-form';
import { appTableFeatures } from '@/lib/table-features';
import { ItemStatus } from '@/lib/types/item.type';
import type { Supply } from '@/lib/types/supply.type';
import { cn } from '@/lib/utils';

// Only ACTIVE supplies are pickable — an inactive vật tư can't be proposed for purchase. Not
// user-facing: unlike SuppliesTableFilter's status dropdown, this picker fixes the filter
// itself rather than offering a choice.
function buildPickedPurchaseRequestItem(
  supply: Supply,
): PurchaseRequestItemFormValue {
  return {
    itemId: supply.id,
    itemCode: supply.code,
    itemName: supply.name,
    itemUnit: supply.unit.name,
    itemImage: supply.image,
    minStock: supply.minStock,
    quantity: 1,
    note: '',
  };
}

export const PurchaseRequestCreateSupplyPickerSection = withForm({
  defaultValues: createPurchaseRequestFormDefaultValues,
  props: { disabled: false },
  render: function Render({ form, disabled }) {
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState<PageSize>(10);
    const [q, setQ] = useState('');
    const [debouncedQ] = useDebounceValue(q, 300);
    const [partnerId, setPartnerId] = useState<string | undefined>();

    // `useField`, not `form.Field`'s render-prop — useReactTable/useMemo below are real hooks
    // and can only be called at the component's top level, not inside a nested render-prop
    // callback. Same field API either way, mirrors
    // CreateQuotationItemsPickerSection.tsx (the repo's other checkbox-picker wizard step).
    const itemsField = useField({ form, name: 'items' });
    const items = itemsField.state.value;

    const partner = useGetBusinessPartnerOptions();

    const suppliesQuery = useQuery({
      ...suppliesQueryOptions({
        page,
        limit: pageSize,
        q: debouncedQ.trim() || undefined,
        partnerId,
        status: ItemStatus.ACTIVE,
      }),
      placeholderData: keepPreviousData,
    });

    const toggleRow = useCallback(
      (supply: Supply) => {
        const index = items.findIndex((item) => item.itemId === supply.id);
        if (index >= 0) {
          itemsField.removeValue(index);
        } else {
          itemsField.pushValue(buildPickedPurchaseRequestItem(supply));
        }
      },
      [items, itemsField],
    );

    const rows = useMemo(
      () => suppliesQuery.data?.data ?? [],
      [suppliesQuery.data],
    );
    const pagination = suppliesQuery.data?.pagination;
    const pickedIds = useMemo(
      () => new Set(items.map((item) => item.itemId)),
      [items],
    );
    const allChecked =
      rows.length > 0 && rows.every((row) => pickedIds.has(row.id));

    // Single `setValue` commit instead of one pushValue/removeValue per row: each array-field
    // mutation is its own form-store write + validation pass, so toggling a full page of 50 was
    // ~50 store writes. It also sidesteps a real bug the per-row loop had — the uncheck branch ran
    // `items.findIndex` against the closed-over `items` snapshot while `removeValue` shifted the
    // live array's indices out from under it mid-loop, deleting the wrong rows after the first.
    const toggleAll = useCallback(
      (checked: boolean) => {
        const pageIds = new Set(rows.map((row) => row.id));
        itemsField.setValue(
          checked
            ? [
                ...items,
                ...rows
                  .filter((row) => !pickedIds.has(row.id))
                  .map(buildPickedPurchaseRequestItem),
              ]
            : items.filter((item) => !pageIds.has(item.itemId)),
        );
      },
      [rows, pickedIds, items, itemsField],
    );

    const columns = useMemo(
      () =>
        buildPurchaseRequestSupplyPickerColumns({
          pickedIds,
          disabled,
          allChecked,
          onToggleRow: toggleRow,
          onToggleAll: toggleAll,
        }),
      [pickedIds, disabled, allChecked, toggleRow, toggleAll],
    );

    const table = useTable({
      data: rows,
      columns,
      features: appTableFeatures,
    });

    return (
      <div className="px-4 py-5 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-base font-medium text-foreground">
              Danh mục vật tư
            </h2>
            <p className="text-sm text-muted-foreground">
              Tích chọn vật tư cần mua. Chỉ hiện vật tư đang sử dụng.
            </p>
          </div>
          <span className="text-xs font-medium text-primary">
            Đã chọn {items.length} vật tư
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(16rem,1.6fr)_minmax(12rem,1fr)]">
          <div className="space-y-1.5">
            <Label
              htmlFor="purchase-request-picker-search"
              className="text-xs font-medium text-muted-foreground"
            >
              Tìm kiếm
            </Label>
            <div className="relative">
              <Input
                id="purchase-request-picker-search"
                className="pr-9 text-xs placeholder:text-muted-foreground/75"
                placeholder="Tìm theo mã, tên vật tư..."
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

          <div className="space-y-1.5">
            <Label
              htmlFor="purchase-request-picker-business-partner"
              className="text-xs font-medium text-muted-foreground"
            >
              Khách hàng
            </Label>
            <ComboboxField
              id="purchase-request-picker-business-partner"
              value={partnerId}
              onValueChange={(value) => {
                setPartnerId(value);
                setPage(1);
              }}
              options={partner.options}
              onSearchChange={partner.onSearchChange}
              isPending={partner.isFetching}
              emptyMessage="Không tìm thấy khách hàng"
              placeholder="Tìm khách hàng..."
              disabled={disabled}
              className="text-xs"
            />
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-md border border-dashed border-border/50 bg-card">
          <Table aria-label="Danh mục vật tư">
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
                        suppliesQuery.isPending
                          ? 'Đang tải...'
                          : 'Không tìm thấy vật tư nào'
                      }
                    />
                  </TableCell>
                </TableRow>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    className={cn(
                      'h-14 cursor-pointer bg-card hover:bg-muted/25',
                      pickedIds.has(row.original.id) && 'bg-primary/5',
                    )}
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
