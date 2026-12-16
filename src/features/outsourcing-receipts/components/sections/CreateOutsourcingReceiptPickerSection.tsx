import { useField } from '@tanstack/react-form';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { flexRender, useTable } from '@tanstack/react-table';
import { Search } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { useDebounceValue } from 'usehooks-ts';
import type { PageSize } from '@/components/shared/composites/Pagination';
import { Pagination } from '@/components/shared/composites/Pagination';
import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useGetOperationOptions } from '@/features/operations/api';
import { pendingOrderItemsQueryOptions } from '@/features/outsourcing-receipts/api/options';
import { buildCreateOutsourcingReceiptPickerColumns } from '@/features/outsourcing-receipts/components/composites/CreateOutsourcingReceiptPickerColumns';
import type { CreateOutsourcingReceiptItemValue } from '@/features/outsourcing-receipts/schemas/create-outsourcing-receipt.schema';
import { createOutsourcingReceiptFormDefaultValues } from '@/features/outsourcing-receipts/schemas/create-outsourcing-receipt.schema';
import { withForm } from '@/hooks/use-app-form';
import { appTableFeatures } from '@/lib/table-features';
import type { PendingOrderItem } from '@/lib/types/outsourcing-receipt.type';
import { cn } from '@/lib/utils';

// SL nhận mặc định bằng SL còn lại (SL đã gửi trừ SL đã nhận qua các OS-IN POSTED trước), không
// phải toàn bộ SL đã gửi — dòng nhận một phần rồi thì phần còn lại mới là gợi ý đúng, người dùng
// tự sửa nếu cần; trọng lượng/diện tích mặc định lấy theo dữ liệu OS-OUT của dòng đó — ghi chú để
// trống, BE không có field gợi ý ghi chú per-dòng. Cùng idiom buildPickedOutsourcingOrderItem
// trong CreateOutsourcingOrderPickerSection.tsx.
function buildPickedOutsourcingReceiptItem(
  row: PendingOrderItem,
): CreateOutsourcingReceiptItemValue {
  const remainingQuantity = row.quantity - row.receivedQuantity;

  return {
    outsourcingOrderItemId: row.id,
    outsourcingOrderId: row.outsourcingOrder.id,
    outsourcingOrderCode: row.outsourcingOrder.code,
    sendDate: row.outsourcingOrder.sendDate,
    supplierId: row.supplier.id,
    supplierName: row.supplier.name,
    productionJobCode: row.jobCode,
    itemCode: row.itemCode,
    itemName: row.itemName,
    image: row.image,
    unitName: row.unit?.name ?? '—',
    operationCode: row.operationCode,
    operationName: row.operationName,
    sentQuantity: row.quantity,
    receivedQuantity: row.receivedQuantity,
    remainingQuantity,
    quantity: remainingQuantity,
    weight: row.weight ?? undefined,
    area: row.area ?? undefined,
    note: '',
  };
}

// Bước ① của wizard "Nhập hàng gia công về" (OS-IN) — tích các dòng OS-OUT cần nhận (GET
// /outsourcing-receipts/pending-order-items, hiện đủ mọi NCC ngay từ đầu — NCC không phải chọn
// trước). NCC của cả phiếu tự suy ra theo dòng đầu tiên được tích — BE bắt buộc
// mọi dòng cùng 1 NCC (E187), nên từ dòng thứ 2 trở đi chỉ được tích dòng cùng NCC với dòng đã
// chọn (xem `toggleRow`/`toggleAll`, và cột "NCC" để phân biệt các dòng). Cùng cấu trúc
// checkbox-nhiều-dòng như CreateOutsourcingOrderPickerSection.tsx.
export const CreateOutsourcingReceiptPickerSection = withForm({
  defaultValues: createOutsourcingReceiptFormDefaultValues,
  props: { disabled: false },
  render: function Render({ form, disabled }) {
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState<PageSize>(10);
    const [q, setQ] = useState('');
    const [debouncedQ] = useDebounceValue(q, 300);
    const [operationId, setOperationId] = useState<string | undefined>();

    const supplierIdField = useField({ form, name: 'supplierId' });
    // `useField`, không phải `form.Field`'s render-prop — useReactTable/useMemo bên dưới là hook
    // thật, cùng lý do CreateOutsourcingOrderPickerSection.tsx.
    const itemsField = useField({ form, name: 'items' });
    const items = itemsField.state.value;
    const lockedSupplierId = items.length > 0 ? items[0].supplierId : undefined;

    const { options: operationOptions } = useGetOperationOptions();

    const query = useQuery({
      ...pendingOrderItemsQueryOptions({
        page,
        limit: pageSize,
        q: debouncedQ.trim() || undefined,
        operationId,
      }),
      placeholderData: keepPreviousData,
    });

    const rows = useMemo(() => query.data?.data ?? [], [query.data]);
    const pagination = query.data?.pagination;
    const pickedIds = useMemo(
      () => new Set(items.map((item) => item.outsourcingOrderItemId)),
      [items],
    );
    // Dòng đã nhận đủ (SL đã gửi − SL đã nhận <= 0) không tính vào "chọn tất cả trang này" —
    // checkbox của chính dòng đó cũng bị khoá ở cột select (PickerColumns.tsx).
    const pickableRows = useMemo(
      () => rows.filter((row) => row.quantity - row.receivedQuantity > 0),
      [rows],
    );

    const toggleRow = useCallback(
      (row: PendingOrderItem) => {
        const index = items.findIndex(
          (item) => item.outsourcingOrderItemId === row.id,
        );
        if (index >= 0) {
          itemsField.removeValue(index);
          if (items.length === 1) {
            supplierIdField.handleChange('');
          }
          return;
        }

        if (row.quantity - row.receivedQuantity <= 0) {
          toast.error('Dòng này đã nhận đủ số lượng đã gửi.');
          return;
        }

        if (items.length > 0 && items[0].supplierId !== row.supplier.id) {
          toast.error(
            'Chỉ có thể chọn các dòng cùng một nhà cung cấp trong 1 phiếu.',
          );
          return;
        }

        itemsField.pushValue(buildPickedOutsourcingReceiptItem(row));
        if (items.length === 0) {
          supplierIdField.handleChange(row.supplier.id);
        }
      },
      [items, itemsField, supplierIdField],
    );

    const toggleAll = useCallback(
      (checked: boolean) => {
        const pageIds = new Set(pickableRows.map((row) => row.id));

        if (checked) {
          const toAdd = pickableRows.filter((row) => !pickedIds.has(row.id));
          const distinctSupplierIds = new Set(
            toAdd.map((row) => row.supplier.id),
          );
          const hasMismatch =
            distinctSupplierIds.size > 1 ||
            (lockedSupplierId !== undefined &&
              toAdd.some((row) => row.supplier.id !== lockedSupplierId));

          if (hasMismatch) {
            toast.error(
              'Các dòng trên trang này thuộc nhiều nhà cung cấp — hãy tìm kiếm để thu hẹp trước khi chọn tất cả.',
            );
            return;
          }

          itemsField.setValue([
            ...items,
            ...toAdd.map(buildPickedOutsourcingReceiptItem),
          ]);
          if (items.length === 0 && toAdd.length > 0) {
            supplierIdField.handleChange(toAdd[0].supplier.id);
          }
        } else {
          const remaining = items.filter(
            (item) => !pageIds.has(item.outsourcingOrderItemId),
          );
          itemsField.setValue(remaining);
          if (remaining.length === 0) {
            supplierIdField.handleChange('');
          }
        }
      },
      [
        pickableRows,
        pickedIds,
        items,
        itemsField,
        supplierIdField,
        lockedSupplierId,
      ],
    );

    const allChecked =
      pickableRows.length > 0 &&
      pickableRows.every((row) => pickedIds.has(row.id));

    const columns = useMemo(
      () =>
        buildCreateOutsourcingReceiptPickerColumns({
          pickedIds,
          disabled: Boolean(disabled),
          allChecked,
          lockedSupplierId,
          onToggleRow: toggleRow,
          onToggleAll: toggleAll,
        }),
      [pickedIds, disabled, allChecked, lockedSupplierId, toggleRow, toggleAll],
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
              ① Chọn hàng cần nhận
            </h2>
            <p className="text-sm text-muted-foreground">
              Tích các dòng OS-OUT cần nhận về — nhà cung cấp của phiếu tự xác
              định theo dòng đầu tiên bạn chọn.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                NCC: {items[0].supplierName}
              </span>
            )}
            <span className="text-xs font-medium text-primary">
              Đã chọn {items.length} dòng
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label
              htmlFor="os-in-picker-search"
              className="text-xs font-medium text-muted-foreground"
            >
              Tìm kiếm
            </Label>
            <div className="relative">
              <Input
                id="os-in-picker-search"
                className="pr-9 text-xs placeholder:text-muted-foreground/75"
                placeholder="Mã OS-OUT, công đoạn..."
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

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="os-in-picker-operation"
              className="text-xs font-medium text-muted-foreground"
            >
              Công đoạn
            </Label>
            <Select
              items={[
                { value: 'all', label: 'Tất cả công đoạn' },
                ...operationOptions,
              ]}
              value={operationId ?? 'all'}
              onValueChange={(value) => {
                if (value === null) return;
                setOperationId(value === 'all' ? undefined : value);
                setPage(1);
              }}
              disabled={disabled}
            >
              <SelectTrigger
                id="os-in-picker-operation"
                className="w-full text-xs"
              >
                <SelectValue placeholder="Tất cả công đoạn" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả công đoạn</SelectItem>
                {operationOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-md border border-dashed border-border/50 bg-card">
          <Table aria-label="Danh sách dòng cần nhận">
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
                  const isPicked = pickedIds.has(row.original.id);
                  const isOtherSupplier =
                    lockedSupplierId !== undefined &&
                    row.original.supplier.id !== lockedSupplierId;
                  const isExhausted =
                    row.original.quantity - row.original.receivedQuantity <= 0;
                  const isLocked = isOtherSupplier || isExhausted;

                  return (
                    <TableRow
                      key={row.id}
                      className={cn(
                        'h-14 bg-card',
                        isLocked
                          ? 'opacity-60'
                          : 'cursor-pointer hover:bg-muted/25',
                        isPicked && 'bg-primary/5',
                      )}
                      onClick={() =>
                        !disabled && !isLocked && toggleRow(row.original)
                      }
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className={cell.column.columnDef.meta?.cellClassName}
                          onClick={(event) =>
                            (cell.column.id === 'select' ||
                              cell.column.id === 'outsourcingOrderCode') &&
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
                supplierIdField.handleChange('');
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
