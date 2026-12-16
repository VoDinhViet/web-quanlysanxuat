import { Magnifer } from '@solar-icons/react';
import { useField } from '@tanstack/react-form';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { flexRender, useTable } from '@tanstack/react-table';
import { RotateCw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useDebounceValue } from 'usehooks-ts';
import type { PageSize } from '@/components/shared/composites/Pagination';
import { Pagination } from '@/components/shared/composites/Pagination';
import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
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
import { CreateInventoryReceiptPurchaseItemsDialog } from '@/features/inventory-receipts/components/composites/CreateInventoryReceiptPurchaseItemsDialog';
import {
  buildCreateInventoryReceiptPurchasePickerColumns,
  isOtherSupplierPurchaseOrder,
} from '@/features/inventory-receipts/components/composites/CreateInventoryReceiptPurchasePickerColumns';
import { createInventoryReceiptPurchaseFormDefaultValues } from '@/features/inventory-receipts/schemas/create-inventory-receipt-purchase.schema';
import { purchaseOrdersQueryOptions } from '@/features/purchase-orders/api';
import { withForm } from '@/hooks/use-app-form';
import { appTableFeatures } from '@/lib/table-features';
import { cn } from '@/lib/utils';

// Bước ① của wizard — tick chọn một hay nhiều PO cùng NCC, đã ORDERED và còn hàng chưa nhận đủ
// (`hasRemainingReceipt: true`, xem purchase-orders-search.schema.ts). Hỗ trợ tìm theo mã PO
// hoặc theo tên/mã vật tư trong PO (`supplyKeyword`). Sau khi chọn PO đầu tiên, PO của NCC khác bị
// khóa; `lockedSupplierId` lấy từ PO đã fetch ở form cha vì PO đã chọn có thể nằm ở trang khác.
export const CreateInventoryReceiptPurchasePickerSection = withForm({
  defaultValues: createInventoryReceiptPurchaseFormDefaultValues,
  props: { disabled: false, lockedSupplierId: '' },
  render: function Render({ form, disabled, lockedSupplierId }) {
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState<PageSize>(10);
    const [q, setQ] = useState('');
    const [debouncedQ] = useDebounceValue(q, 300);
    const [supplyKeyword, setSupplyKeyword] = useState('');
    const [debouncedSupplyKeyword] = useDebounceValue(supplyKeyword, 300);
    // PO đang mở dialog "xem nhanh" — một id thay vì boolean mỗi hàng, để chỉ mở được 1 lúc.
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
      ...purchaseOrdersQueryOptions({
        page,
        limit: pageSize,
        q: debouncedQ.trim() || undefined,
        supplyKeyword: debouncedSupplyKeyword.trim() || undefined,
        hasRemainingReceipt: true,
      }),
      placeholderData: keepPreviousData,
    });

    // Trim giống hệt query bên trên: gõ toàn khoảng trắng không lọc gì, nên cũng không hiện
    // nút "Xóa tìm kiếm" lẫn empty state "không tìm thấy".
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
                        // Ô checkbox là nút chọn PO, không phải vùng mở xem nhanh — chặn bubble
                        // để click checkbox không bật dialog cùng lúc.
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
