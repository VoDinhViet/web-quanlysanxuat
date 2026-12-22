import { useField } from '@tanstack/react-form';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { flexRender, useTable } from '@tanstack/react-table';
import { Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { requisitionLinesQueryOptions } from '@/features/inventory-requisitions/api/options';
import { buildCreateInventoryRequisitionPickerColumns } from '@/features/inventory-requisitions/components/composites/CreateInventoryRequisitionPickerColumns';
import type { InventoryRequisitionItemFormValue } from '@/features/inventory-requisitions/schemas/create-inventory-requisition.schema';
import {
  createInventoryRequisitionFormDefaultValues,
  resolveDefaultRequisitionQuantity,
} from '@/features/inventory-requisitions/schemas/create-inventory-requisition.schema';
import { withForm } from '@/hooks/use-app-form';
import { appTableFeatures } from '@/lib/table-features';
import type { InventoryRequisitionLine } from '@/lib/types/inventory-requisition.type';
import { InventoryRequisitionType } from '@/lib/types/inventory-requisition.type';
import { cn } from '@/lib/utils';

// Tự động điền SL lãnh mặc định = SL có thể lãnh tối đa (tôn trọng BOM còn lại và tồn kho có thể lãnh)
function buildPickedRequisitionItem(
  line: InventoryRequisitionLine,
): InventoryRequisitionItemFormValue {
  return {
    itemId: line.item.id,
    quantity: resolveDefaultRequisitionQuantity(line),
    note: '',
    line: {
      itemCode: line.item.code,
      itemName: line.item.name,
      unitName: line.unit.name,
      itemImage: line.image,
      bomQuantity: line.bomQuantity,
      issuedQuantity: line.issuedQuantity,
      awaitingIssueQuantity: line.awaitingIssueQuantity,
      onHand: line.onHand,
      reservedQuantity: line.reservedQuantity,
      issuableQuantity: line.issuableQuantity,
      availableQuantity: line.availableQuantity,
    },
  };
}

// Thông báo rỗng bảng — tách hàm riêng cho dễ đọc/debug thay vì ternary lồng ngay trong JSX. Có
// đúng 3 trạng thái loại trừ lẫn nhau: chưa chọn Job (chỉ luồng LSX), đang chờ query, hoặc đã tải
// xong mà không có dòng nào.
function resolveRequisitionLinesEmptyTitle(params: {
  isJobFlow: boolean;
  hasProductionJobId: boolean;
  isPending: boolean;
}): string {
  if (params.isJobFlow && !params.hasProductionJobId) {
    return 'Chọn Job ở bước ① trước';
  }

  if (params.isPending) {
    return 'Đang tải...';
  }

  return 'Không tìm thấy vật tư nào';
}

// Checkbox picker rập khuôn PurchaseRequestCreateSupplyPickerSection.tsx — đọc lại
// type/productionJobId của form qua useField (`productionJobId` chọn ở bước Job của luồng LSX).
// Cả 2 luồng dùng chung 1 API (requisitionLinesQueryOptions) — productionJobId optional quyết
// định có khoanh vùng theo định mức BOM của Job hay không, không phải hai nguồn dữ liệu khác
// nhau. useField, không phải form.Field's render-prop: useReactTable/useMemo bên dưới là hook
// thật, chỉ gọi được ở top level.
export const CreateInventoryRequisitionPickerSection = withForm({
  defaultValues: createInventoryRequisitionFormDefaultValues,
  props: { disabled: false },
  render: function Render({ form, disabled }) {
    const [page, setPage] = useState(1);
    const [q, setQ] = useState('');
    const [debouncedQ] = useDebounceValue(q, 300);

    const type = useField({ form, name: 'type' }).state.value;
    const productionJobId = useField({ form, name: 'productionJobId' }).state
      .value;
    const productionJobOperationId = useField({
      form,
      name: 'productionJobOperationId',
    }).state.value;
    const isJobFlow = type === InventoryRequisitionType.PRODUCTION;
    const jobId = isJobFlow ? productionJobId || undefined : undefined;
    // An operation only narrows the list inside a chosen job.
    const jobOperationId = jobId
      ? productionJobOperationId || undefined
      : undefined;

    // An operation's supplies are pre-ticked from the first page, so that page has to hold them all.
    const [pageSize, setPageSize] = useState<PageSize>(() => {
      if (jobOperationId) return 50;
      return 10;
    });

    const itemsField = useField({ form, name: 'items' });
    const items = itemsField.state.value;

    const linesQuery = useQuery({
      ...requisitionLinesQueryOptions({
        productionJobId: jobId,
        productionJobOperationId: jobOperationId,
        page,
        limit: pageSize,
        q: debouncedQ.trim() || undefined,
      }),
      placeholderData: keepPreviousData,
      enabled: !isJobFlow || Boolean(productionJobId),
    });

    const toggleRow = useCallback(
      (line: InventoryRequisitionLine) => {
        if (line.isFullyIssued || line.issuableQuantity <= 0) {
          return;
        }
        const currentItems = itemsField.state.value;
        const exists = currentItems.some(
          (item) => item.itemId === line.item.id,
        );
        if (exists) {
          itemsField.setValue(
            currentItems.filter((item) => item.itemId !== line.item.id),
          );
        } else {
          itemsField.setValue([
            ...currentItems.filter((item) => item.itemId !== line.item.id),
            buildPickedRequisitionItem(line),
          ]);
        }
      },
      [itemsField],
    );

    const rows = useMemo(() => linesQuery.data?.data ?? [], [linesQuery.data]);
    const pagination = linesQuery.data?.pagination;
    const pickedIds = useMemo(
      () => new Set(items.map((item) => item.itemId)),
      [items],
    );
    const pickableRows = useMemo(
      () =>
        rows.filter((row) => !row.isFullyIssued && row.issuableQuantity > 0),
      [rows],
    );
    const allChecked =
      pickableRows.length > 0 &&
      pickableRows.every((row) => pickedIds.has(row.item.id));

    // Coming from an operation ("Lãnh vật tư cho công đoạn này"): its supplies start ticked, at
    // the BOM quantity it still needs.
    const prefilledOperationRef = useRef<string>(undefined);
    useEffect(() => {
      if (!jobOperationId || !linesQuery.data || linesQuery.isPlaceholderData) {
        return;
      }
      if (prefilledOperationRef.current === jobOperationId) return;

      prefilledOperationRef.current = jobOperationId;
      if (itemsField.state.value.length === 0) {
        itemsField.setValue(pickableRows.map(buildPickedRequisitionItem));
      }
    }, [
      jobOperationId,
      linesQuery.data,
      linesQuery.isPlaceholderData,
      pickableRows,
      itemsField,
    ]);

    // Một `setValue` duy nhất thay vì loop pushValue/removeValue theo từng dòng — lọc kỹ trùng ID
    const toggleAll = useCallback(
      (checked: boolean) => {
        const pageIds = new Set(pickableRows.map((row) => row.item.id));
        const currentItems = itemsField.state.value;
        if (!checked) {
          itemsField.setValue(
            currentItems.filter((item) => !pageIds.has(item.itemId)),
          );
          return;
        }
        const currentItemIds = new Set(currentItems.map((item) => item.itemId));
        const newItems = pickableRows
          .filter((row) => !currentItemIds.has(row.item.id))
          .map(buildPickedRequisitionItem);
        itemsField.setValue([...currentItems, ...newItems]);
      },
      [pickableRows, itemsField],
    );

    const columns = useMemo(
      () =>
        buildCreateInventoryRequisitionPickerColumns({
          pickedIds,
          disabled,
          allChecked,
          hasPickableRows: pickableRows.length > 0,
          showOperationQuantity: Boolean(jobOperationId),
          onToggleRow: toggleRow,
          onToggleAll: toggleAll,
        }),
      [
        pickedIds,
        disabled,
        allChecked,
        pickableRows.length,
        jobOperationId,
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
              ② Chọn vật tư
            </h2>
            <p className="text-sm text-muted-foreground">
              {isJobFlow
                ? 'Danh sách vật tư trong định mức BOM của Job đã chọn.'
                : 'Mọi vật tư nguyên liệu (SUPPLY) tại Kho nguyên vật liệu.'}
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            {isJobFlow && rows.length > 0 && (
              <span className="text-muted-foreground">
                Đã đủ BOM:{' '}
                <span className="font-medium text-foreground">
                  {rows.filter((r) => r.isFullyIssued).length}/{rows.length}
                </span>{' '}
                vật tư
              </span>
            )}
            <span className="font-medium text-primary">
              Đã chọn {items.length} vật tư
            </span>
          </div>
        </div>

        <div className="mt-4 max-w-sm space-y-1.5">
          <Label
            htmlFor="requisition-picker-search"
            className="text-xs font-medium text-muted-foreground"
          >
            Tìm kiếm
          </Label>
          <div className="relative">
            <Input
              id="requisition-picker-search"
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

        <div className="mt-4 overflow-x-auto rounded-md border border-dashed border-border/50 bg-card">
          <Table aria-label="Danh sách vật tư">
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
                      title={resolveRequisitionLinesEmptyTitle({
                        isJobFlow,
                        hasProductionJobId: Boolean(productionJobId),
                        isPending: linesQuery.isPending,
                      })}
                    />
                  </TableCell>
                </TableRow>
              ) : (
                table.getRowModel().rows.map((row) => {
                  const isPicked = pickedIds.has(row.original.item.id);
                  const isUnpickable =
                    row.original.isFullyIssued ||
                    row.original.issuableQuantity <= 0;

                  return (
                    <TableRow
                      key={row.original.item.id}
                      className={cn(
                        'h-14 bg-card',
                        isUnpickable
                          ? 'cursor-not-allowed bg-muted/10 opacity-60'
                          : 'cursor-pointer hover:bg-muted/25',
                        isPicked && 'bg-primary/5',
                      )}
                      onClick={(event) => {
                        // The checkbox toggles the row by itself.
                        const fromCheckbox = (
                          event.target as HTMLElement
                        ).closest('[role="checkbox"], input');
                        if (!fromCheckbox && !disabled && !isUnpickable) {
                          toggleRow(row.original);
                        }
                      }}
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
