import { Link } from '@tanstack/react-router';
import { createColumnHelper } from '@tanstack/react-table';
import { format, parseISO } from 'date-fns';
import {
  PaymentRequestStatusBadge,
  PaymentRequestUrgentBadge,
} from '@/features/payment-requests/components/primitives/PaymentRequestBadges';
import {
  PaymentRequestActionsCell,
  PaymentRequestAmountCell,
} from '@/features/payment-requests/components/primitives/PaymentRequestTableCells';
import { currencySymbols, formatSignedAmount } from '@/lib/currency';
import type { appTableFeatures } from '@/lib/table-features';
import { vnZone } from '@/lib/time';
import type { PaymentRequest } from '@/lib/types/payment-request.type';

const col = createColumnHelper<typeof appTableFeatures, PaymentRequest>();

export const paymentRequestsColumns = col.columns([
  col.accessor('code', {
    header: 'Mã yêu cầu TT',
    meta: { headerClassName: 'min-w-36' },
    cell: ({ getValue, row }) => (
      <div className="flex items-center gap-2">
        <Link
          to="/manage/payment-requests/$paymentRequestId"
          params={{ paymentRequestId: row.original.id }}
          className="font-mono text-xs font-medium text-primary hover:underline"
        >
          {getValue()}
        </Link>
        {row.original.isUrgent && <PaymentRequestUrgentBadge />}
      </div>
    ),
  }),

  col.accessor((row) => row.purchaseOrder.code, {
    id: 'purchaseOrder',
    header: 'PO',
    meta: { headerClassName: 'min-w-28' },
    cell: ({ row }) => (
      <Link
        to="/manage/purchase-orders/$purchaseOrderId"
        params={{ purchaseOrderId: row.original.purchaseOrder.id }}
        className="font-mono text-xs font-medium text-primary hover:underline"
      >
        {row.original.purchaseOrder.code}
      </Link>
    ),
  }),

  col.accessor((row) => row.supplier.name, {
    id: 'supplier',
    header: 'Nhà cung cấp',
    meta: { headerClassName: 'min-w-40' },
  }),

  col.accessor((row) => row.purchaseOrder.orderDate, {
    id: 'poDate',
    header: 'Ngày PO',
    meta: {
      headerClassName: 'min-w-28 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue }) =>
      format(parseISO(getValue(), { in: vnZone }), 'dd/MM/yyyy'),
  }),

  col.accessor('purchaseOrderTotalAmount', {
    header: 'Giá trị PO',
    meta: {
      headerClassName: 'min-w-36 text-right',
      cellClassName: 'text-right',
    },
    cell: ({ row, getValue }) => (
      <PaymentRequestAmountCell
        value={getValue()}
        currency={row.original.currency}
      />
    ),
  }),

  col.accessor('requestedAmount', {
    header: 'Giá trị YCTT',
    meta: {
      headerClassName: 'min-w-36 text-right',
      cellClassName: 'text-right',
    },
    cell: ({ row, getValue }) => {
      const extraCost = row.original.extraCost;
      return (
        <div className="space-y-0.5">
          <PaymentRequestAmountCell
            value={getValue()}
            currency={row.original.currency}
          />
          {extraCost !== 0 && (
            <p className="text-[11px] font-medium text-primary">
              {formatSignedAmount(extraCost)}{' '}
              {currencySymbols[row.original.currency]}
            </p>
          )}
        </div>
      );
    },
  }),

  col.accessor('supplierInvoiceNo', {
    header: 'Số hóa đơn',
    meta: { headerClassName: 'min-w-32' },
    cell: ({ getValue }) => getValue() ?? '—',
  }),

  col.accessor('status', {
    header: 'Trạng thái',
    meta: {
      headerClassName: 'min-w-36 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue }) => <PaymentRequestStatusBadge status={getValue()} />,
  }),

  col.accessor('createdAt', {
    header: 'Ngày tạo',
    meta: {
      headerClassName: 'min-w-36 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue }) =>
      format(parseISO(getValue(), { in: vnZone }), 'dd/MM/yyyy HH:mm'),
  }),

  col.display({
    id: 'actions',
    header: 'Thao tác',
    meta: {
      headerClassName: 'min-w-20 text-center',
      cellClassName: 'font-normal',
    },
    cell: ({ row }) => (
      <PaymentRequestActionsCell paymentRequestId={row.original.id} />
    ),
  }),
]);
