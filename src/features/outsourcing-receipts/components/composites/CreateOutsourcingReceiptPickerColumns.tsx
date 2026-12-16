import { Link } from '@tanstack/react-router';
import { createColumnHelper } from '@tanstack/react-table';
import { format, parseISO } from 'date-fns';
import { ItemImageCell } from '@/components/shared/primitives/ItemImageCell';

import { Checkbox } from '@/components/ui/checkbox';
import type { appTableFeatures } from '@/lib/table-features';
import { vnZone } from '@/lib/time';
import type { PendingOrderItem } from '@/lib/types/outsourcing-receipt.type';

const quantityFormatter = new Intl.NumberFormat('vi-VN');

const pendingOrderItemColumnHelper = createColumnHelper<
  typeof appTableFeatures,
  PendingOrderItem
>();

type BuildCreateOutsourcingReceiptPickerColumnsArgs = {
  pickedIds: Set<string>;
  disabled: boolean;
  allChecked: boolean;
  lockedSupplierId: string | undefined;
  onToggleRow: (row: PendingOrderItem) => void;
  onToggleAll: (checked: boolean) => void;
};

// Own useReactTable columns cho bước ① — cùng idiom CreateOutsourcingOrderPickerColumns.tsx (bảng
// checkbox nhiều dòng, không phải radio 1 dòng như CreateInventoryReceiptPurchasePickerColumns.tsx,
// vì một phiếu OS-IN ở màn hình này có thể gộp nhiều dòng OS-OUT khác nhau, miễn cùng NCC). NCC
// không chọn tay trước — `lockedSupplierId` là NCC của dòng đầu tiên đã chọn (undefined nếu chưa
// chọn dòng nào); dòng khác NCC bị khoá không cho tích, tránh vi phạm ràng buộc BE (E187). Dòng đã
// nhận đủ (`quantity - receivedQuantity <= 0`) cũng không chọn được, bất kể prop `disabled`.
export function buildCreateOutsourcingReceiptPickerColumns({
  pickedIds,
  disabled,
  allChecked,
  lockedSupplierId,
  onToggleRow,
  onToggleAll,
}: BuildCreateOutsourcingReceiptPickerColumnsArgs) {
  return pendingOrderItemColumnHelper.columns([
    pendingOrderItemColumnHelper.display({
      id: 'select',
      header: () => (
        <Checkbox
          checked={allChecked}
          disabled={disabled}
          onCheckedChange={onToggleAll}
          aria-label="Chọn tất cả"
        />
      ),
      meta: {
        headerClassName:
          'w-14 min-w-14 px-2 text-center [&:has([role=checkbox])]:px-2',
        cellClassName:
          'w-14 min-w-14 px-2 text-center [&:has([role=checkbox])]:px-2',
      },
      cell: ({ row }) => {
        const isOtherSupplier =
          lockedSupplierId !== undefined &&
          row.original.supplier.id !== lockedSupplierId;
        const isExhausted =
          row.original.quantity - row.original.receivedQuantity <= 0;

        return (
          <Checkbox
            checked={pickedIds.has(row.original.id)}
            disabled={disabled || isOtherSupplier || isExhausted}
            onCheckedChange={() => onToggleRow(row.original)}
            aria-label={`Chọn ${row.original.itemName}`}
          />
        );
      },
    }),
    pendingOrderItemColumnHelper.accessor((row) => row.outsourcingOrder.code, {
      id: 'outsourcingOrderCode',
      header: 'OS-OUT',
      meta: { headerClassName: 'min-w-28' },
      cell: ({ getValue, row }) => (
        <Link
          to="/manage/outsourcing-orders/$outsourcingOrderId"
          params={{ outsourcingOrderId: row.original.outsourcingOrder.id }}
          className="font-mono text-xs text-primary hover:underline"
        >
          {getValue()}
        </Link>
      ),
    }),
    pendingOrderItemColumnHelper.accessor((row) => row.supplier.name, {
      id: 'supplierName',
      header: 'NCC',
      meta: { headerClassName: 'min-w-32' },
    }),
    pendingOrderItemColumnHelper.accessor(
      (row) => row.outsourcingOrder.sendDate,
      {
        id: 'sendDate',
        header: 'Ngày gửi',
        meta: {
          headerClassName: 'min-w-24 text-center',
          cellClassName: 'text-center text-xs text-muted-foreground',
        },
        cell: ({ getValue }) =>
          format(parseISO(getValue(), { in: vnZone }), 'dd/MM/yyyy'),
      },
    ),
    pendingOrderItemColumnHelper.accessor('jobCode', {
      header: 'Job',
      meta: {
        headerClassName: 'min-w-24',
        cellClassName: 'font-mono text-xs text-muted-foreground',
      },
      cell: ({ getValue }) => getValue() ?? '—',
    }),
    pendingOrderItemColumnHelper.display({
      id: 'image',
      header: 'Hình ảnh',
      meta: { headerClassName: 'w-20 text-center' },
      cell: ({ row }) => (
        <ItemImageCell
          image={row.original.image}
          name={row.original.itemName}
        />
      ),
    }),
    pendingOrderItemColumnHelper.display({
      id: 'item',
      header: 'Chi tiết',
      meta: { headerClassName: 'min-w-48' },
      cell: ({ row }) => (
        <div>
          <p className="text-xs font-medium text-foreground">
            {row.original.itemName}
          </p>
          <p className="font-mono text-xs text-muted-foreground">
            {row.original.itemCode}
          </p>
        </div>
      ),
    }),
    pendingOrderItemColumnHelper.accessor('operationName', {
      header: 'Công đoạn',
      meta: { headerClassName: 'min-w-32' },
    }),
    pendingOrderItemColumnHelper.accessor((row) => row.unit?.name ?? '—', {
      id: 'unitName',
      header: 'ĐVT',
      meta: {
        headerClassName: 'w-16',
        cellClassName: 'text-muted-foreground',
      },
    }),
    pendingOrderItemColumnHelper.accessor('quantity', {
      header: 'SL đã gửi',
      meta: {
        headerClassName: 'w-24 text-right',
        cellClassName: 'text-right tabular-nums text-muted-foreground',
      },
      cell: ({ getValue }) => quantityFormatter.format(getValue()),
    }),
    pendingOrderItemColumnHelper.accessor('receivedQuantity', {
      header: 'SL đã nhận',
      meta: {
        headerClassName: 'w-24 text-right',
        cellClassName: 'text-right tabular-nums text-muted-foreground',
      },
      cell: ({ getValue }) => quantityFormatter.format(getValue()),
    }),
    pendingOrderItemColumnHelper.display({
      id: 'remaining',
      header: 'Còn lại',
      meta: { headerClassName: 'w-28 text-right', cellClassName: 'text-right' },
      cell: ({ row }) => {
        const remaining = row.original.quantity - row.original.receivedQuantity;
        return remaining > 0 ? (
          <span className="font-medium text-foreground tabular-nums">
            {quantityFormatter.format(remaining)}
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
            Đã nhận đủ
          </span>
        );
      },
    }),
  ]);
}
