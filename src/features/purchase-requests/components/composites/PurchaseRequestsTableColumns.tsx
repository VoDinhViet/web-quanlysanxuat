import { createColumnHelper } from '@tanstack/react-table';
import { format, parseISO } from 'date-fns';
import {
  PurchaseRequestArchivedBadge,
  PurchaseRequestStatusBadge,
} from '@/features/purchase-requests/components/primitives/PurchaseRequestBadges';
import {
  PurchaseRequestActionsCell,
  PurchaseRequestSourceCell,
} from '@/features/purchase-requests/components/primitives/PurchaseRequestTableCells';
import type { appTableFeatures } from '@/lib/table-features';
import { vnZone } from '@/lib/time';
import type { PurchaseRequest } from '@/lib/types/purchase-request.type';

const purchaseRequestColumnHelper = createColumnHelper<
  typeof appTableFeatures,
  PurchaseRequest
>();

export const purchaseRequestColumns = purchaseRequestColumnHelper.columns([
  purchaseRequestColumnHelper.accessor('code', {
    header: 'Mã phiếu',
    meta: { headerClassName: 'min-w-28' },
    cell: ({ getValue }) => (
      <span className="font-mono font-medium text-primary">{getValue()}</span>
    ),
  }),
  purchaseRequestColumnHelper.accessor('createdAt', {
    header: 'Ngày tạo',
    meta: {
      headerClassName: 'min-w-28 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue }) =>
      format(parseISO(getValue(), { in: vnZone }), 'dd/MM/yyyy'),
  }),
  purchaseRequestColumnHelper.accessor('neededDate', {
    header: 'Ngày cần',
    meta: {
      headerClassName: 'min-w-28 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue }) =>
      format(parseISO(getValue(), { in: vnZone }), 'dd/MM/yyyy'),
  }),
  purchaseRequestColumnHelper.accessor(
    (row) => row.requesterBy?.fullName ?? '—',
    {
      id: 'requester',
      header: 'Người đề xuất',
      meta: { headerClassName: 'min-w-32' },
    },
  ),
  purchaseRequestColumnHelper.accessor((row) => row.department.name, {
    id: 'department',
    header: 'Bộ phận',
    meta: { headerClassName: 'min-w-32' },
  }),
  purchaseRequestColumnHelper.display({
    id: 'source',
    header: 'PO liên quan / Lý do',
    meta: { headerClassName: 'min-w-32' },
    cell: ({ row }) => (
      <PurchaseRequestSourceCell
        productionOrder={row.original.productionOrder}
        note={row.original.note}
      />
    ),
  }),
  purchaseRequestColumnHelper.accessor('status', {
    header: 'Trạng thái',
    meta: {
      headerClassName: 'min-w-28 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ row }) => (
      <div className="flex flex-col items-center gap-1">
        <PurchaseRequestStatusBadge status={row.original.status} />
        {row.original.archivedAt && <PurchaseRequestArchivedBadge />}
      </div>
    ),
  }),
  purchaseRequestColumnHelper.display({
    id: 'actions',
    header: 'Thao tác',
    meta: {
      headerClassName: 'min-w-24 text-center',
      cellClassName: 'font-normal',
    },
    cell: ({ row }) => (
      <PurchaseRequestActionsCell purchaseRequest={row.original} />
    ),
  }),
]);
