import { createColumnHelper } from '@tanstack/react-table';
import { format, parseISO } from 'date-fns';
import { SupplierReturnStatusBadge } from '@/features/supplier-returns/components/primitives/SupplierReturnBadges';
import { SupplierReturnActionsCell } from '@/features/supplier-returns/components/primitives/SupplierReturnTableCells';
import type { appTableFeatures } from '@/lib/table-features';
import { vnZone } from '@/lib/time';
import type { SupplierReturn } from '@/lib/types/supplier-return.type';

const quantityFormatter = new Intl.NumberFormat('vi-VN');

const supplierReturnColumnHelper = createColumnHelper<
  typeof appTableFeatures,
  SupplierReturn
>();

// Trimmed to what's needed to scan the list at a glance — Mã IQC/Mã NK/PO moved to the detail
// page (opened from "Thao tác"), and mã/tên vật tư + SL trả/ĐVT each collapse into one column,
// same identity-cell idiom as ProductsTableColumns.
export const supplierReturnsColumns = supplierReturnColumnHelper.columns([
  supplierReturnColumnHelper.accessor('code', {
    header: 'Mã trả NCC',
    meta: { headerClassName: 'min-w-28' },
    cell: ({ getValue }) => (
      <span className="font-mono font-medium text-primary">{getValue()}</span>
    ),
  }),

  supplierReturnColumnHelper.display({
    id: 'item',
    header: 'Vật tư',
    meta: { headerClassName: 'min-w-48' },
    cell: ({ row }) => (
      <div className="min-w-0">
        <p className="truncate text-xs font-medium text-foreground">
          {row.original.itemName}
        </p>
        <p className="truncate font-mono text-xs text-muted-foreground">
          {row.original.itemCode}
        </p>
      </div>
    ),
  }),

  supplierReturnColumnHelper.accessor((row) => row.supplier.name, {
    id: 'supplier',
    header: 'Nhà cung cấp',
    meta: { headerClassName: 'min-w-36' },
  }),

  supplierReturnColumnHelper.display({
    id: 'quantity',
    header: 'SL trả',
    meta: {
      headerClassName: 'min-w-24 text-right',
      cellClassName: 'text-right',
    },
    cell: ({ row }) => (
      <span className="font-medium text-foreground tabular-nums">
        {quantityFormatter.format(row.original.quantity)}{' '}
        {row.original.item ? (
          <span className="font-normal text-muted-foreground">
            {row.original.item.unit.name}
          </span>
        ) : null}
      </span>
    ),
  }),

  supplierReturnColumnHelper.accessor('status', {
    header: 'Trạng thái',
    meta: {
      headerClassName: 'min-w-28 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue }) => <SupplierReturnStatusBadge status={getValue()} />,
  }),

  supplierReturnColumnHelper.accessor('returnDate', {
    header: 'Ngày trả',
    meta: {
      headerClassName: 'min-w-28 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue }) =>
      format(parseISO(getValue(), { in: vnZone }), 'dd/MM/yyyy'),
  }),

  supplierReturnColumnHelper.display({
    id: 'actions',
    header: 'Thao tác',
    meta: {
      headerClassName: 'min-w-24 text-center',
      cellClassName: 'font-normal',
    },
    cell: ({ row }) => (
      <SupplierReturnActionsCell supplierReturn={row.original} />
    ),
  }),
]);
