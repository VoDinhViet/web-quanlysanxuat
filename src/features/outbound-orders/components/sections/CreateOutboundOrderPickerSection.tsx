import { useField } from '@tanstack/react-form';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { flexRender, useTable } from '@tanstack/react-table';
import { useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';
import type { PageSize } from '@/components/shared/composites/Pagination';
import { Pagination } from '@/components/shared/composites/Pagination';
import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { unfulfilledOrderItemsQueryOptions } from '@/features/outbound-orders/api/options';
import { buildCreateOutboundOrderPickerColumns } from '@/features/outbound-orders/components/composites/CreateOutboundOrderPickerColumns';
import type { CreateOutboundOrderPickerFilters } from '@/features/outbound-orders/components/composites/CreateOutboundOrderPickerFilter';
import { CreateOutboundOrderPickerFilter } from '@/features/outbound-orders/components/composites/CreateOutboundOrderPickerFilter';
import { AvailableQuantityLegend } from '@/features/outbound-orders/components/primitives/UnfulfilledOrderItemCells';
import { useUnfulfilledOrderItemLookup } from '@/features/outbound-orders/hooks/use-unfulfilled-order-item-lookup';
import type { CreateOutboundOrderItemValue } from '@/features/outbound-orders/schemas/create-outbound-order.schema';
import { createOutboundOrderFormDefaultValues } from '@/features/outbound-orders/schemas/create-outbound-order.schema';
import { withForm } from '@/hooks/use-app-form';
import { appTableFeatures } from '@/lib/table-features';
import type { UnfulfilledOrderItem } from '@/lib/types/outbound-order.type';
import { cn } from '@/lib/utils';

// SL giao mặc định bằng toàn bộ SL đặt (BE chưa trả SL đã giao/còn lại ở endpoint picker — đây là
// gợi ý tốt nhất có sẵn, người dùng tự sửa nếu cần). Cùng idiom
// buildPickedOutsourcingReceiptItem trong CreateOutsourcingReceiptPickerSection.tsx. Chỉ giữ 5
// field OutboundOrderItemReqDto cần — không lưu snapshot hiển thị (xem
// create-outbound-order.schema.ts, useUnfulfilledOrderItemLookup).
function buildPickedOutboundOrderItem(
  row: UnfulfilledOrderItem,
): CreateOutboundOrderItemValue {
  const remainingQuantity = Math.max(
    0,
    row.orderedQuantity - row.issuedQuantity,
  );
  return {
    orderItemId: row.orderItemId,
    productionJobId: row.job?.id ?? null,
    quantity: remainingQuantity > 0 ? remainingQuantity : row.orderedQuantity,
    ngQuantity: 0,
    note: '',
  };
}

// Bước ① của wizard "Tạo phiếu giao hàng" (DO) — tích các dòng PO chưa hoàn thành cần giao (GET
// /outbound-orders/unfulfilled-order-items). Khách hàng của cả phiếu tự suy ra theo dòng đầu tiên
// được tích — BE bắt buộc mọi dòng cùng 1 khách hàng (E192), nên từ dòng thứ 2 trở đi chỉ được
// tích dòng cùng khách hàng với dòng đã chọn (xem `toggleRow`/`toggleAll`). Khung lọc phía trên
// (CreateOutboundOrderPickerFilter) lọc ở BE; đổi lọc thì về trang 1, các dòng đã tích vẫn giữ.
export const CreateOutboundOrderPickerSection = withForm({
  defaultValues: createOutboundOrderFormDefaultValues,
  props: { disabled: false },
  render: function Render({ form, disabled }) {
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState<PageSize>(10);
    const [filters, setFilters] = useState<CreateOutboundOrderPickerFilters>(
      {},
    );

    const lookupUnfulfilledOrderItem = useUnfulfilledOrderItemLookup();
    const partnerIdField = useField({ form, name: 'partnerId' });
    // `useField`, không phải `form.Field`'s render-prop — useReactTable/useMemo bên dưới là hook
    // thật, cùng lý do CreateOutsourcingReceiptPickerSection.tsx.
    const itemsField = useField({ form, name: 'items' });
    const items = itemsField.state.value;
    const lockedPartnerId =
      items.length > 0
        ? lookupUnfulfilledOrderItem(items[0].orderItemId)?.partner.id
        : undefined;

    const query = useQuery({
      ...unfulfilledOrderItemsQueryOptions({
        page,
        limit: pageSize,
        ...filters,
      }),
      placeholderData: keepPreviousData,
    });

    const rows = useMemo(() => query.data?.data ?? [], [query.data]);
    const pagination = query.data?.pagination;
    const pickedIds = useMemo(
      () => new Set(items.map((item) => item.orderItemId)),
      [items],
    );

    const toggleRow = useCallback(
      (row: UnfulfilledOrderItem) => {
        const index = items.findIndex(
          (item) => item.orderItemId === row.orderItemId,
        );
        if (index >= 0) {
          itemsField.removeValue(index);
          if (items.length === 1) {
            partnerIdField.handleChange('');
          }
          return;
        }

        if (
          lockedPartnerId !== undefined &&
          lockedPartnerId !== row.partner.id
        ) {
          toast.error(
            'Chỉ có thể chọn các dòng cùng một khách hàng trong 1 phiếu.',
          );
          return;
        }

        itemsField.pushValue(buildPickedOutboundOrderItem(row));
        if (items.length === 0) {
          partnerIdField.handleChange(row.partner.id);
        }
      },
      [items, itemsField, partnerIdField, lockedPartnerId],
    );

    const selectableRows = useMemo(
      () => rows.filter((row) => row.orderedQuantity - row.issuedQuantity > 0),
      [rows],
    );

    const toggleAll = useCallback(
      (checked: boolean) => {
        const pageIds = new Set(rows.map((row) => row.orderItemId));

        if (checked) {
          const toAdd = selectableRows.filter(
            (row) => !pickedIds.has(row.orderItemId),
          );
          const distinctPartnerIds = new Set(
            toAdd.map((row) => row.partner.id),
          );
          const hasMismatch =
            distinctPartnerIds.size > 1 ||
            (lockedPartnerId !== undefined &&
              toAdd.some((row) => row.partner.id !== lockedPartnerId));

          if (hasMismatch) {
            toast.error(
              'Các dòng trên trang này thuộc nhiều khách hàng — hãy thu hẹp trước khi chọn tất cả.',
            );
            return;
          }

          itemsField.setValue([
            ...items,
            ...toAdd.map(buildPickedOutboundOrderItem),
          ]);
          if (items.length === 0 && toAdd.length > 0) {
            partnerIdField.handleChange(toAdd[0].partner.id);
          }
        } else {
          const remaining = items.filter(
            (item) => !pageIds.has(item.orderItemId),
          );
          itemsField.setValue(remaining);
          if (remaining.length === 0) {
            partnerIdField.handleChange('');
          }
        }
      },
      [
        rows,
        selectableRows,
        pickedIds,
        items,
        itemsField,
        partnerIdField,
        lockedPartnerId,
      ],
    );

    const allChecked =
      selectableRows.length > 0 &&
      selectableRows.every((row) => pickedIds.has(row.orderItemId));

    const columns = useMemo(
      () =>
        buildCreateOutboundOrderPickerColumns({
          pickedIds,
          disabled: Boolean(disabled),
          allChecked,
          lockedPartnerId,
          onToggleRow: toggleRow,
          onToggleAll: toggleAll,
        }),
      [pickedIds, disabled, allChecked, lockedPartnerId, toggleRow, toggleAll],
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
              ① Chọn PO/Job cần giao
            </h2>
            <p className="text-sm text-muted-foreground">
              Tích các dòng PO cần giao — khách hàng của phiếu tự xác định theo
              dòng đầu tiên bạn chọn.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                KH:{' '}
                {lookupUnfulfilledOrderItem(items[0].orderItemId)?.partner
                  .name ?? '—'}
              </span>
            )}
            <span className="text-xs font-medium text-primary">
              Đã chọn {items.length} dòng
            </span>
          </div>
        </div>

        <CreateOutboundOrderPickerFilter
          filters={filters}
          onChange={(nextFilters) => {
            setFilters(nextFilters);
            setPage(1);
          }}
        />

        <div className="mt-4 overflow-x-auto rounded-md border border-dashed border-border/50 bg-card">
          <Table aria-label="Danh sách dòng PO/Job cần giao">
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
            <TableBody
              className={cn(
                query.isFetching && 'pointer-events-none opacity-50',
              )}
            >
              {table.getRowModel().rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columns.length}>
                    <TableEmpty
                      colSpan={columns.length}
                      title={
                        query.isPending
                          ? 'Đang tải...'
                          : 'Không tìm thấy dòng nào'
                      }
                    />
                  </TableCell>
                </TableRow>
              ) : (
                table.getRowModel().rows.map((row) => {
                  const isPicked = pickedIds.has(row.original.orderItemId);
                  const isOtherPartner =
                    lockedPartnerId !== undefined &&
                    row.original.partner.id !== lockedPartnerId;

                  return (
                    <TableRow
                      key={row.id}
                      className={cn(
                        'h-14 bg-card',
                        isOtherPartner
                          ? 'opacity-60'
                          : 'cursor-pointer hover:bg-muted/25',
                        isPicked && 'bg-primary/5',
                      )}
                      onClick={() =>
                        !disabled && !isOtherPartner && toggleRow(row.original)
                      }
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className={cell.column.columnDef.meta?.cellClassName}
                          onClick={(event) =>
                            (cell.column.id === 'select' ||
                              cell.column.id === 'orderCode' ||
                              cell.column.id === 'job') &&
                            event.stopPropagation()
                          }
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>

        <AvailableQuantityLegend />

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

        {items.length > 0 && (
          <div className="mt-3 flex justify-end">
            <Button
              type="button"
              variant="ghost"
              className="text-xs text-muted-foreground hover:text-destructive"
              disabled={disabled}
              onClick={() => {
                itemsField.setValue([]);
                partnerIdField.handleChange('');
              }}
            >
              Bỏ chọn tất cả
            </Button>
          </div>
        )}
      </div>
    );
  },
});
