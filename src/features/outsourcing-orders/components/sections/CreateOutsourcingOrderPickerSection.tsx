import { CloseCircle } from '@solar-icons/react';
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
import { outsourceableOperationsQueryOptions } from '@/features/outsourcing-orders/api/options';
import { buildCreateOutsourcingOrderPickerColumns } from '@/features/outsourcing-orders/components/composites/CreateOutsourcingOrderPickerColumns';
import type { CreateOutsourcingOrderItemValue } from '@/features/outsourcing-orders/schemas/create-outsourcing-order.schema';
import {
  createOutsourcingOrderFormDefaultValues,
  getOutsourcingItemOperationKey,
} from '@/features/outsourcing-orders/schemas/create-outsourcing-order.schema';
import { useGetProductionJobOptions } from '@/features/production-jobs/api';
import { withForm } from '@/hooks/use-app-form';
import { appTableFeatures } from '@/lib/table-features';
import type { OutsourceableOperation } from '@/lib/types/outsourcing-order.type';
import { cn } from '@/lib/utils';

// Item form value mirrors OutsourceableOperation field-for-field (xem create-outsourcing-order.schema.ts)
// cộng 4 field nhập mới, nên chọn 1 dòng chỉ cần spread — không liệt kê lại từng ref lồng thủ công.
// SL gửi lần này mặc định bằng toàn bộ "Còn được phép gửi" — người dùng chỉnh xuống ở bước ② nếu
// chỉ gửi một phần, thay vì phải gõ lại từ ô trống mỗi dòng.
function buildPickedOutsourcingOrderItem(
  row: OutsourceableOperation,
): CreateOutsourcingOrderItemValue {
  return {
    ...row,
    quantity: row.remainingQuantity,
    weight: undefined,
    area: undefined,
    note: '',
  };
}

export const CreateOutsourcingOrderPickerSection = withForm({
  defaultValues: createOutsourcingOrderFormDefaultValues,
  props: {
    disabled: false,
    // Deep-link tuỳ chọn (xem OutsourcingOrderForm.tsx) — chỉ seed giá trị khởi tạo cho 2
    // filter bên dưới, không tự động tick chọn dòng nào.
    initialProductionJobId: undefined as string | undefined,
    initialOperationId: undefined as string | undefined,
    // Phiếu đang sửa: SL của chính nó không bị trừ khỏi "còn được gửi" ở picker.
    editingOutsourcingOrderId: undefined as string | undefined,
  },
  render: function Render({
    form,
    disabled,
    initialProductionJobId,
    initialOperationId,
    editingOutsourcingOrderId,
  }) {
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState<PageSize>(10);
    const [q, setQ] = useState('');
    const [debouncedQ] = useDebounceValue(q, 300);
    const [productionJobId, setProductionJobId] = useState(
      initialProductionJobId,
    );
    const [operationId, setOperationId] = useState(initialOperationId);

    const { options: jobOptions } = useGetProductionJobOptions();
    const { options: operationOptions } = useGetOperationOptions();

    // `useField`, not `form.Field`'s render-prop — useReactTable/useMemo below are real hooks,
    // same reasoning as PurchaseRequestCreateSupplyPickerSection.tsx.
    const itemsField = useField({ form, name: 'items' });
    const items = itemsField.state.value;

    // Một phiếu chỉ gửi 1 công đoạn: dòng đầu tiên được tích khóa công đoạn của cả phiếu. Các dòng
    // công đoạn khác vẫn hiện nhưng bị vô hiệu hóa (không lọc ẩn đi) — bỏ chọn hết là mở lại.
    const lockedItem = items.at(0);
    const lockedOperationKey = lockedItem
      ? getOutsourcingItemOperationKey(lockedItem)
      : undefined;

    const query = useQuery({
      ...outsourceableOperationsQueryOptions({
        page,
        limit: pageSize,
        q: debouncedQ.trim() || undefined,
        productionJobId,
        operationId,
        excludeOutsourcingOrderId: editingOutsourcingOrderId,
      }),
      placeholderData: keepPreviousData,
    });

    const rows = useMemo(() => query.data?.data ?? [], [query.data]);
    const pagination = query.data?.pagination;
    const pickedOperationIds = useMemo(
      () => new Set(items.map((item) => item.productionJobOperationId)),
      [items],
    );

    const isRowLocked = useCallback(
      (row: OutsourceableOperation) =>
        row.remainingQuantity <= 0 ||
        (lockedOperationKey !== undefined &&
          getOutsourcingItemOperationKey(row) !== lockedOperationKey),
      [lockedOperationKey],
    );

    const toggleRow = useCallback(
      (row: OutsourceableOperation) => {
        const index = items.findIndex(
          (item) =>
            item.productionJobOperationId === row.productionJobOperationId,
        );
        if (index >= 0) {
          itemsField.removeValue(index);
        } else {
          itemsField.pushValue(buildPickedOutsourcingOrderItem(row));
        }
      },
      [items, itemsField],
    );

    const pickableRows = useMemo(
      () => rows.filter((row) => !isRowLocked(row)),
      [rows, isRowLocked],
    );
    // Chọn cả trang chỉ hợp lệ khi mọi dòng chọn được cùng một công đoạn. Không cần thêm nhánh
    // `lockedOperationKey !== undefined` (isRowLocked đã loại mọi dòng khác key, nên các dòng còn
    // lại tất yếu cùng key) lẫn `length > 0` (size === 1 đã bao hàm).
    const canToggleAll =
      new Set(pickableRows.map(getOutsourcingItemOperationKey)).size === 1;

    const toggleAll = useCallback(
      (checked: boolean) => {
        const pageIds = new Set(
          pickableRows.map((row) => row.productionJobOperationId),
        );
        itemsField.setValue(
          checked
            ? [
                ...items,
                ...pickableRows
                  .filter(
                    (row) =>
                      !pickedOperationIds.has(row.productionJobOperationId),
                  )
                  .map(buildPickedOutsourcingOrderItem),
              ]
            : items.filter(
                (item) => !pageIds.has(item.productionJobOperationId),
              ),
        );
      },
      [pickableRows, pickedOperationIds, items, itemsField],
    );

    const allChecked =
      pickableRows.length > 0 &&
      pickableRows.every((row) =>
        pickedOperationIds.has(row.productionJobOperationId),
      );

    const columns = useMemo(
      () =>
        buildCreateOutsourcingOrderPickerColumns({
          pickedOperationIds,
          disabled: Boolean(disabled),
          allChecked,
          canToggleAll,
          isRowLocked,
          onToggleRow: toggleRow,
          onToggleAll: toggleAll,
        }),
      [
        pickedOperationIds,
        disabled,
        allChecked,
        canToggleAll,
        isRowLocked,
        toggleRow,
        toggleAll,
      ],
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
              ① Chọn chi tiết cần gia công
            </h2>
            <p className="text-sm text-muted-foreground">
              Tích chọn các chi tiết cần gửi đi gia công ngoài. Chi tiết đã gửi
              đủ định mức không chọn được nữa.
            </p>
          </div>
          <span className="text-xs font-medium text-primary">
            Đã chọn {items.length} chi tiết
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label
              htmlFor="os-out-picker-search"
              className="text-xs font-medium text-muted-foreground"
            >
              Tìm kiếm
            </Label>
            <div className="relative">
              <Input
                id="os-out-picker-search"
                className="pr-9 text-xs placeholder:text-muted-foreground/75"
                placeholder="Mã Job, mã/tên chi tiết..."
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
              htmlFor="os-out-picker-job"
              className="text-xs font-medium text-muted-foreground"
            >
              Job
            </Label>
            <Select
              items={[{ value: 'all', label: 'Tất cả Job' }, ...jobOptions]}
              value={productionJobId ?? 'all'}
              onValueChange={(value) => {
                if (value === null) return;
                setProductionJobId(value === 'all' ? undefined : value);
                setPage(1);
              }}
              disabled={disabled}
            >
              <SelectTrigger id="os-out-picker-job" className="w-full text-xs">
                <SelectValue placeholder="Tất cả Job" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả Job</SelectItem>
                {jobOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="os-out-picker-operation"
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
                id="os-out-picker-operation"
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

        {lockedItem && (
          <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-sm">
            <span className="text-muted-foreground">Đang chọn công đoạn</span>
            <button
              type="button"
              disabled={disabled}
              aria-label={`Bỏ chọn công đoạn ${lockedItem.operation.name} để đổi công đoạn`}
              title="Bỏ chọn tất cả để đổi công đoạn"
              className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 py-1 pr-2 pl-3 font-medium text-primary transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50"
              onClick={() => itemsField.setValue([])}
            >
              {lockedItem.operation.name}
              <CloseCircle weight="Bold" className="size-4" />
            </button>
            <span className="text-xs text-muted-foreground">
              · {items.length} chi tiết. Chi tiết công đoạn khác không chọn được
              trong cùng một phiếu.
            </span>
          </div>
        )}

        <div className="mt-4 overflow-x-auto rounded-md border border-dashed border-border/50 bg-card">
          <Table aria-label="Danh sách chi tiết cần gia công">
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
                          : 'Không tìm thấy chi tiết nào'
                      }
                    />
                  </TableCell>
                </TableRow>
              ) : (
                table.getRowModel().rows.map((row) => {
                  const isPicked = pickedOperationIds.has(
                    row.original.productionJobOperationId,
                  );
                  const isLocked = isRowLocked(row.original);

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
                      title={
                        isLocked && row.original.remainingQuantity > 0
                          ? 'Khác công đoạn đang chọn của phiếu'
                          : undefined
                      }
                      onClick={() =>
                        !disabled && !isLocked && toggleRow(row.original)
                      }
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className={cell.column.columnDef.meta?.cellClassName}
                          onClick={(event) =>
                            cell.column.id === 'select' &&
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
      </div>
    );
  },
});
