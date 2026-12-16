import { createColumnHelper } from '@tanstack/react-table';
import { ItemImageCell } from '@/components/shared/primitives/ItemImageCell';

import { Checkbox } from '@/components/ui/checkbox';
import type { appTableFeatures } from '@/lib/table-features';
import type { OutsourceableOperation } from '@/lib/types/outsourcing-order.type';

const quantityFormatter = new Intl.NumberFormat('vi-VN');

const outsourcingOrderPickerColumnHelper = createColumnHelper<
  typeof appTableFeatures,
  OutsourceableOperation
>();

type BuildCreateOutsourcingOrderPickerColumnsArgs = {
  pickedOperationIds: Set<string>;
  disabled: boolean;
  allChecked: boolean;
  // "Chọn tất cả" chỉ dùng được khi mọi dòng chọn được trên trang cùng 1 công đoạn (hoặc đã khóa
  // công đoạn) — một phiếu chỉ gửi 1 công đoạn.
  canToggleAll: boolean;
  // Đã gửi đủ định mức, hoặc khác công đoạn đang chọn của phiếu.
  isRowLocked: (row: OutsourceableOperation) => boolean;
  onToggleRow: (row: OutsourceableOperation) => void;
  onToggleAll: (checked: boolean) => void;
};

// Own useReactTable columns, independent of the shared DataTable — same reasoning as
// PurchaseRequestCreateSupplyPickerColumns.tsx (the repo's other checkbox-column picker). A row
// đã gửi đủ định mức hoặc khác công đoạn đang chọn (`isRowLocked`) không chọn được, bất kể prop `disabled`.
export function buildCreateOutsourcingOrderPickerColumns({
  pickedOperationIds,
  disabled,
  allChecked,
  canToggleAll,
  isRowLocked,
  onToggleRow,
  onToggleAll,
}: BuildCreateOutsourcingOrderPickerColumnsArgs) {
  return outsourcingOrderPickerColumnHelper.columns([
    outsourcingOrderPickerColumnHelper.display({
      id: 'select',
      header: () => (
        <Checkbox
          checked={allChecked}
          disabled={disabled || !canToggleAll}
          onCheckedChange={onToggleAll}
          aria-label="Chọn tất cả trang này"
          title={
            canToggleAll
              ? undefined
              : 'Chọn 1 công đoạn (hoặc tích 1 dòng) để chọn tất cả'
          }
        />
      ),
      meta: {
        headerClassName:
          'w-14 min-w-14 px-2 text-center [&:has([role=checkbox])]:px-2',
        cellClassName:
          'w-14 min-w-14 px-2 text-center [&:has([role=checkbox])]:px-2',
      },
      cell: ({ row }) => (
        <Checkbox
          checked={pickedOperationIds.has(
            row.original.productionJobOperationId,
          )}
          disabled={disabled || isRowLocked(row.original)}
          onCheckedChange={() => onToggleRow(row.original)}
          aria-label={`Chọn ${row.original.bomItem.name}`}
        />
      ),
    }),
    outsourcingOrderPickerColumnHelper.accessor((row) => row.job.code, {
      id: 'job',
      header: 'Job',
      meta: {
        headerClassName: 'min-w-24',
        cellClassName: 'font-mono text-xs text-muted-foreground',
      },
    }),
    outsourcingOrderPickerColumnHelper.display({
      id: 'image',
      header: 'Hình ảnh',
      meta: { headerClassName: 'w-20 text-center' },
      cell: ({ row }) => (
        <ItemImageCell
          image={row.original.image}
          name={row.original.bomItem.name}
        />
      ),
    }),
    outsourcingOrderPickerColumnHelper.display({
      id: 'item',
      header: 'Chi tiết',
      meta: { headerClassName: 'min-w-48' },
      cell: ({ row }) => (
        <div>
          <p className="text-xs font-medium text-foreground">
            {row.original.bomItem.name}
          </p>
          <p className="font-mono text-xs text-muted-foreground">
            {row.original.bomItem.code}
          </p>
        </div>
      ),
    }),
    outsourcingOrderPickerColumnHelper.accessor((row) => row.operation.name, {
      id: 'operation',
      header: 'Công đoạn',
      meta: { headerClassName: 'min-w-32' },
    }),
    outsourcingOrderPickerColumnHelper.accessor(
      (row) => row.unit?.name ?? '—',
      {
        id: 'unit',
        header: 'ĐVT',
        meta: {
          headerClassName: 'w-16',
          cellClassName: 'text-muted-foreground',
        },
      },
    ),
    outsourcingOrderPickerColumnHelper.accessor('plannedQuantity', {
      header: 'SL định mức',
      meta: {
        headerClassName: 'w-28 text-right',
        cellClassName: 'text-right tabular-nums text-muted-foreground',
      },
      cell: ({ getValue }) => quantityFormatter.format(getValue()),
    }),
    outsourcingOrderPickerColumnHelper.accessor('sentQuantity', {
      header: 'Đã gửi',
      meta: {
        headerClassName: 'w-24 text-right',
        cellClassName: 'text-right tabular-nums text-muted-foreground',
      },
      cell: ({ getValue }) => quantityFormatter.format(getValue()),
    }),
    outsourcingOrderPickerColumnHelper.display({
      id: 'remaining',
      header: 'Còn được phép gửi',
      meta: { headerClassName: 'w-36 text-right', cellClassName: 'text-right' },
      cell: ({ row }) =>
        row.original.remainingQuantity > 0 ? (
          <span className="font-medium text-foreground tabular-nums">
            {quantityFormatter.format(row.original.remainingQuantity)}
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
            Đã gửi đủ
          </span>
        ),
    }),
  ]);
}
