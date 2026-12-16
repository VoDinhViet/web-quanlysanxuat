import { createColumnHelper } from '@tanstack/react-table';
import { format, parseISO } from 'date-fns';
import {
  IqcDispositionBadge,
  IqcResultBadge,
  IqcStatusBadge,
} from '@/features/iqc/components/primitives/IqcBadges';
import {
  IqcActionsCell,
  IqcPoOrReasonCell,
} from '@/features/iqc/components/primitives/IqcTableCells';
import type { appTableFeatures } from '@/lib/table-features';
import { vnZone } from '@/lib/time';
import type { Iqc } from '@/lib/types/iqc.type';

const quantityFormatter = new Intl.NumberFormat('vi-VN');

const iqcColumnHelper = createColumnHelper<typeof appTableFeatures, Iqc>();

// Trimmed from the mockup's 14 columns to what's needed to scan the list at a glance — "#", "Mã
// NK" (now only a filter, see IqcTableFilter.tsx's "Mở rộng"), and "Ghi chú" dropped; mã/tên vật
// tư collapse into one "Vật tư" column, same identity-cell idiom as SupplierReturnsTableColumns.
export const iqcColumns = iqcColumnHelper.columns([
  iqcColumnHelper.accessor('code', {
    header: 'Mã IQC',
    meta: { headerClassName: 'min-w-28' },
    cell: ({ getValue }) => (
      <span className="font-mono text-xs font-medium text-primary">
        {getValue()}
      </span>
    ),
  }),

  iqcColumnHelper.display({
    id: 'item',
    header: 'Vật tư',
    meta: { headerClassName: 'min-w-56' },
    cell: ({ row }) => (
      <div className="max-w-72 min-w-0">
        <p
          className="line-clamp-2 text-xs font-medium break-words text-foreground"
          title={row.original.itemName}
        >
          {row.original.itemName}
        </p>
        <p className="truncate font-mono text-xs text-muted-foreground">
          {row.original.itemCode}
        </p>
      </div>
    ),
  }),

  iqcColumnHelper.accessor(
    (row) => row.supplier?.name ?? row.customer?.name ?? '—',
    {
      id: 'supplier',
      header: 'NCC / Khách hàng',
      meta: { headerClassName: 'min-w-36' },
      cell: ({ getValue }) => (
        <span className="block max-w-40 truncate">{getValue()}</span>
      ),
    },
  ),

  iqcColumnHelper.display({
    id: 'quantity',
    header: 'Số lượng (ĐVT)',
    meta: {
      headerClassName: 'min-w-32 text-right',
      cellClassName: 'text-right',
    },
    cell: ({ row }) => (
      <span className="font-medium text-foreground tabular-nums">
        {quantityFormatter.format(row.original.quantity)}{' '}
        {row.original.item ? (
          <span className="font-normal text-muted-foreground">
            ({row.original.item.unit.name})
          </span>
        ) : null}
      </span>
    ),
  }),

  iqcColumnHelper.display({
    id: 'poOrReason',
    header: 'PO / Lý do',
    meta: { headerClassName: 'min-w-32' },
    cell: ({ row }) => (
      <IqcPoOrReasonCell
        purchaseOrder={row.original.purchaseOrder}
        reason={row.original.reason}
      />
    ),
  }),

  iqcColumnHelper.accessor('inspectionDate', {
    header: 'Ngày kiểm',
    meta: {
      headerClassName: 'min-w-28 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue }) =>
      format(parseISO(getValue(), { in: vnZone }), 'dd/MM/yyyy'),
  }),

  iqcColumnHelper.accessor('result', {
    header: 'Kết quả QC',
    meta: {
      headerClassName: 'min-w-24 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue }) => <IqcResultBadge result={getValue()} />,
  }),

  iqcColumnHelper.accessor('disposition', {
    header: 'Quyết định xử lý',
    meta: {
      headerClassName: 'min-w-36 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue }) => {
      const disposition = getValue();

      return disposition ? (
        <IqcDispositionBadge disposition={disposition} />
      ) : (
        <span className="text-xs text-muted-foreground">-</span>
      );
    },
  }),

  iqcColumnHelper.accessor('status', {
    header: 'Trạng thái',
    meta: {
      headerClassName: 'min-w-28 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue }) => <IqcStatusBadge status={getValue()} />,
  }),

  iqcColumnHelper.display({
    id: 'actions',
    header: 'Thao tác',
    meta: {
      headerClassName: 'min-w-24 text-center',
      cellClassName: 'font-normal',
    },
    cell: ({ row }) => <IqcActionsCell iqcId={row.original.id} />,
  }),
]);
