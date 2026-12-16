import { createColumnHelper } from '@tanstack/react-table';
import { format, parseISO } from 'date-fns';
import { ProductionOrderStatusBadge } from '@/features/production-orders/components/primitives/ProductionOrderBadges';
import {
  DueDateCell,
  ProductionOrderActionsCell,
} from '@/features/production-orders/components/primitives/ProductionOrderTableCells';
import type { appTableFeatures } from '@/lib/table-features';
import { vnZone } from '@/lib/time';
import type { ProductionOrder } from '@/lib/types/production-order.type';

const productionOrderColumnHelper = createColumnHelper<
  typeof appTableFeatures,
  ProductionOrder
>();

// No "Ngày tạo"/"Người tạo" columns — ProductionOrderResDto doesn't expose createdAt/creator.
export const productionOrderColumns = productionOrderColumnHelper.columns([
  productionOrderColumnHelper.accessor('code', {
    header: 'Mã LSX',
    meta: { headerClassName: 'min-w-28' },
    cell: ({ getValue }) => {
      const code = getValue();
      return code ? (
        <span className="font-mono font-medium text-primary">{code}</span>
      ) : (
        <span className="text-muted-foreground">—</span>
      );
    },
  }),
  productionOrderColumnHelper.display({
    id: 'source',
    header: 'Nguồn',
    meta: { headerClassName: 'min-w-28' },
    cell: ({ row }) =>
      row.original.ncrCode ? (
        <span className="font-mono text-xs">NCR {row.original.ncrCode}</span>
      ) : (
        <span className="text-xs text-muted-foreground">Đơn hàng</span>
      ),
  }),
  productionOrderColumnHelper.accessor((row) => row.order.code, {
    id: 'orderCode',
    header: 'Số đơn hàng (SO)',
    meta: { headerClassName: 'min-w-32' },
    cell: ({ getValue }) => (
      <span className="font-mono font-medium text-primary">{getValue()}</span>
    ),
  }),
  productionOrderColumnHelper.accessor((row) => row.order.buyerPoNo ?? '—', {
    id: 'buyerPoNo',
    header: 'PO',
    meta: { headerClassName: 'min-w-28' },
    cell: ({ getValue }) => <span className="font-mono">{getValue()}</span>,
  }),
  productionOrderColumnHelper.accessor(
    (row) => row.order.customer?.name ?? '—',
    {
      id: 'customer',
      header: 'Khách hàng',
      meta: { headerClassName: 'min-w-44' },
    },
  ),
  productionOrderColumnHelper.accessor((row) => row.order.orderDate, {
    id: 'orderDate',
    header: 'Ngày đặt đơn',
    meta: {
      headerClassName: 'min-w-32 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue }) =>
      format(parseISO(getValue(), { in: vnZone }), 'dd/MM/yyyy'),
  }),
  productionOrderColumnHelper.accessor((row) => row.order.dueDate, {
    id: 'dueDate',
    header: 'Ngày giao',
    meta: {
      headerClassName: 'min-w-32 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue }) => <DueDateCell dueDate={getValue()} />,
  }),
  productionOrderColumnHelper.accessor('status', {
    header: 'Trạng thái',
    meta: {
      headerClassName: 'min-w-32 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue }) => <ProductionOrderStatusBadge tone={getValue()} />,
  }),
  productionOrderColumnHelper.display({
    id: 'actions',
    header: 'Thao tác',
    meta: {
      headerClassName: 'min-w-24 text-center',
      cellClassName: 'font-normal',
    },
    cell: ({ row }) => <ProductionOrderActionsCell row={row.original} />,
  }),
]);
