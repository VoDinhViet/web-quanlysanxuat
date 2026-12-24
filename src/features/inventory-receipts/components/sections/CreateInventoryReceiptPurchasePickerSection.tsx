import { Magnifer } from '@solar-icons/react';
import { useField } from '@tanstack/react-form';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { flexRender, useTable } from '@tanstack/react-table';
import { RotateCw, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useDebounceValue } from 'usehooks-ts';
import type { PageSize } from '@/components/shared/composites/Pagination';
import { Pagination } from '@/components/shared/composites/Pagination';
import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { Button } from '@/components/ui/button';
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
import { receivablePurchaseOrdersQueryOptions } from '@/features/inventory-receipts/api/options';
import { CreateInventoryReceiptPurchaseItemsDialog } from '@/features/inventory-receipts/components/composites/CreateInventoryReceiptPurchaseItemsDialog';
import {
  buildCreateInventoryReceiptPurchasePickerColumns,
  isOtherSupplierPurchaseOrder,
} from '@/features/inventory-receipts/components/composites/CreateInventoryReceiptPurchasePickerColumns';
import { createInventoryReceiptPurchaseFormDefaultValues } from '@/features/inventory-receipts/schemas/create-inventory-receipt-purchase.schema';
import { withForm } from '@/hooks/use-app-form';
import { appTableFeatures } from '@/lib/table-features';
import type { ReceivablePurchaseOrderDetail } from '@/lib/types/purchase-order.type';
import { cn } from '@/lib/utils';

export const CreateInventoryReceiptPurchasePickerSection = withForm({
  defaultValues: createInventoryReceiptPurchaseFormDefaultValues,
  props: {
    disabled: false,
    lockedSupplierId: '',
    selectedPurchaseOrders: [] as ReceivablePurchaseOrderDetail[],
  },
  render: function Render({
    form,
    disabled,
    lockedSupplierId,
    selectedPurchaseOrders,
  }) {
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState<PageSize>(10);
    const [q, setQ] = useState('');
    const [debouncedQ] = useDebounceValue(q, 300);
    const [supplyKeyword, setSupplyKeyword] = useState('');
    const [debouncedSupplyKeyword] = useDebounceValue(supplyKeyword, 300);
    const [peekPurchaseOrderId, setPeekPurchaseOrderId] = useState<
      string | null
    >(null);

    const purchaseOrderIdsField = useField({ form, name: 'purchaseOrderIds' });
    const selectedPurchaseOrderIds = purchaseOrderIdsField.state.value;
    const { handleChange: setPurchaseOrderIds } = purchaseOrderIdsField;

    const columns = useMemo(
      () =>
        buildCreateInventoryReceiptPurchasePickerColumns({
          selectedPurchaseOrderIds,
          lockedSupplierId,
          disabled,
          onToggle: (purchaseOrderId, checked) =>
            setPurchaseOrderIds(
              checked
                ? [...selectedPurchaseOrderIds, purchaseOrderId]
                : selectedPurchaseOrderIds.filter(
                    (selectedId) => selectedId !== purchaseOrderId,
                  ),
            ),
        }),
      [
        selectedPurchaseOrderIds,
        lockedSupplierId,
        disabled,
        setPurchaseOrderIds,
      ],
    );

    const poQuery = useQuery({
      ...receivablePurchaseOrdersQueryOptions({
        page,
        limit: pageSize,
        q: debouncedQ.trim() || undefined,
        supplyKeyword: debouncedSupplyKeyword.trim() || undefined,
      }),
      placeholderData: keepPreviousData,
    });

    const hasFilter = Boolean(q.trim() || supplyKeyword.trim());

    const handleResetSearch = () => {
      setQ('');
      setSupplyKeyword('');
      setPage(1);
    };

    const purchaseOrdersPage = poQuery.data?.data ?? [];
    const pagination = poQuery.data?.pagination;

    const reactTable = useTable({
      data: purchaseOrdersPage,
      columns,
      features: appTableFeatures,
    });

    return (
      <div className="px-4 py-5 sm:px-5">
        <div>
          <h2 className="font-heading text-base font-medium text-foreground">
            ① Chọn PO cần nhập
          </h2>
          <p className="text-sm text-muted-foreground">
            Chỉ hiện các PO đã đặt hàng và còn vật tư chưa nhập kho. Có thể chọn
            nhiều PO của cùng một nhà cung cấp để gộp vào một phiếu nhập.
          </p>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="w-full max-w-xs space-y-1.5">
            <Label
              htmlFor="receipt-purchase-search"
              className="text-xs font-medium text-muted-foreground"
            >
              Mã PO
            </Label>
            <div className="relative">
              <Input
                id="receipt-purchase-search"
                className="pr-9 text-xs placeholder:text-muted-foreground/75"
                placeholder="Tìm theo mã PO..."
                value={q}
                disabled={disabled}
                onChange={(event) => {
                  setQ(event.target.value);
                  setPage(1);
                }}
              />
              <Magnifer className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>

          <div className="w-full max-w-xs space-y-1.5">
            <Label
              htmlFor="receipt-purchase-supply-search"
              className="text-xs font-medium text-muted-foreground"
            >
              Vật tư
            </Label>
            <div className="relative">
              <Input
                id="receipt-purchase-supply-search"
                className="pr-9 text-xs placeholder:text-muted-foreground/75"
                placeholder="Tìm theo tên hoặc mã vật tư..."
                value={supplyKeyword}
                disabled={disabled}
                onChange={(event) => {
                  setSupplyKeyword(event.target.value);
                  setPage(1);
                }}
              />
              <Magnifer className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>

          {hasFilter && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-9 shrink-0 text-xs"
              disabled={disabled}
              onClick={handleResetSearch}
            >
              <RotateCw className="size-3.5" />
              Xóa tìm kiếm
            </Button>
          )}
        </div>

        {selectedPurchaseOrderIds.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-md bg-primary/5 py-1.5 pr-1.5 pl-3 text-xs">
            <span className="text-muted-foreground">
              Đang chọn{' '}
              <strong className="font-medium text-foreground">
                {selectedPurchaseOrderIds.length} PO
              </strong>
              {selectedPurchaseOrders.length > 0 &&
                ` của ${selectedPurchaseOrders[0].supplier.name}`}
            </span>
            {selectedPurchaseOrders.map((purchaseOrder) => (
              <Button
                key={purchaseOrder.id}
                type="button"
                variant="outline"
                size="sm"
                className="h-7 gap-1 px-2 font-mono text-xs"
                disabled={disabled}
                aria-label={`Bỏ chọn PO ${purchaseOrder.code}`}
                onClick={() =>
                  setPurchaseOrderIds(
                    selectedPurchaseOrderIds.filter(
                      (selectedId) => selectedId !== purchaseOrder.id,
                    ),
                  )
                }
              >
                {purchaseOrder.code}
                <X className="size-3" />
              </Button>
            ))}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="ml-auto h-7 px-2 text-xs"
              disabled={disabled}
              onClick={() => setPurchaseOrderIds([])}
            >
              Bỏ chọn tất cả
            </Button>
          </div>
        )}

        <div className="mt-4 overflow-hidden rounded-md border border-dashed border-border/50 bg-card">
          <Table aria-label="Danh sách PO cần nhập">
            <TableHeader className="[&>tr]:h-12 [&>tr]:hover:bg-muted/45">
              <TableRow>
                {reactTable.getFlatHeaders().map((header) => (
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
              {reactTable.getRowModel().rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columns.length}>
                    {poQuery.isError && (
                      <TableQueryError
                        error={poQuery.error.message}
                        onRetry={() => void poQuery.refetch()}
                      />
                    )}
                    {!poQuery.isError && (
                      <TableEmpty
                        colSpan={columns.length}
                        title={
                          poQuery.isPending
                            ? 'Đang tải...'
                            : hasFilter
                              ? 'Không tìm thấy đơn đặt hàng NCC phù hợp'
                              : 'Không có PO nào cần nhập kho'
                        }
                        description={
                          hasFilter
                            ? 'Thử tìm kiếm với từ khóa khác hoặc xóa tìm kiếm.'
                            : undefined
                        }
                      />
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                reactTable.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    className={cn(
                      'h-14 cursor-pointer bg-card hover:bg-muted/25',
                      isOtherSupplierPurchaseOrder(row.original, {
                        selectedPurchaseOrderIds,
                        lockedSupplierId,
                      }) && 'opacity-50',
                    )}
                    onClick={() => setPeekPurchaseOrderId(row.original.id)}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className={cell.column.columnDef.meta?.cellClassName}
                        onClick={
                          cell.column.id === 'select'
                            ? (event) => event.stopPropagation()
                            : undefined
                        }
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

        <CreateInventoryReceiptPurchaseItemsDialog
          purchaseOrderId={peekPurchaseOrderId}
          onClose={() => setPeekPurchaseOrderId(null)}
        />
      </div>
    );
  },
});
