import { Link } from '@tanstack/react-router';
import { createColumnHelper } from '@tanstack/react-table';
import type { CreateOutboundOrderItemValue } from '@/features/outbound-orders/schemas/create-outbound-order.schema';
import { decimalFormatter } from '@/lib/currency';
import type { appTableFeatures } from '@/lib/table-features';
import type { UnfulfilledOrderItem } from '@/lib/types/outbound-order.type';

const confirmColumnHelper = createColumnHelper<
  typeof appTableFeatures,
  CreateOutboundOrderItemValue
>();

// Bảng chi tiết chỉ đọc của bước ③ — mirror cột của CreateOutboundOrderItemsColumns.tsx (item
// value chỉ giữ 5 field gửi BE, Order/Job/Item/Unit/SL đặt tra lại qua
// `lookupUnfulfilledOrderItem`, xem useUnfulfilledOrderItemLookup), nên giờ là 1 hàm build thay vì
// hằng module scope như trước — khác idiom CreateOutsourcingReceiptConfirmColumns.tsx (không cần
// tra cứu gì thêm nên vẫn là hằng).
export function buildCreateOutboundOrderConfirmColumns(
  lookupUnfulfilledOrderItem: (
    orderItemId: string,
  ) => UnfulfilledOrderItem | undefined,
) {
  return confirmColumnHelper.columns([
    confirmColumnHelper.display({
      id: 'index',
      header: 'STT',
      meta: {
        headerClassName: 'w-10',
        cellClassName: 'text-muted-foreground',
      },
      cell: ({ row }) => row.index + 1,
    }),
    confirmColumnHelper.display({
      id: 'poJob',
      header: 'PO / Job',
      meta: { headerClassName: 'w-32' },
      cell: ({ row }) => {
        const source = lookupUnfulfilledOrderItem(row.original.orderItemId);
        if (!source) return '—';
        return (
          <div className="flex flex-col gap-0.5">
            <Link
              to="/manage/orders/$orderId"
              params={{ orderId: source.order.id }}
              className="block truncate font-mono text-xs font-medium text-primary hover:underline"
            >
              {source.order.buyerPoNo ?? '—'}
            </Link>
            <span className="truncate font-mono text-xs text-muted-foreground">
              {source.job?.code ?? '—'}
            </span>
          </div>
        );
      },
    }),
    confirmColumnHelper.display({
      id: 'item',
      header: 'Chi tiết',
      meta: { headerClassName: 'w-44' },
      cell: ({ row }) => {
        const source = lookupUnfulfilledOrderItem(row.original.orderItemId);
        return (
          <div>
            <p className="truncate font-medium text-foreground">
              {source?.item.name ?? '—'}
            </p>
            <p className="truncate font-mono text-xs text-muted-foreground">
              {source?.item.code} · ĐVT: {source?.unit.name}
            </p>
          </div>
        );
      },
    }),
    confirmColumnHelper.display({
      id: 'revision',
      header: 'Rev',
      meta: {
        headerClassName: 'w-16 text-center',
        cellClassName: 'text-center font-mono text-xs',
      },
      cell: ({ row }) =>
        lookupUnfulfilledOrderItem(row.original.orderItemId)?.item.revision ??
        '—',
    }),
    confirmColumnHelper.display({
      id: 'orderedQuantity',
      header: 'SL đặt',
      meta: {
        headerClassName: 'w-20 text-right',
        cellClassName: 'text-right tabular-nums text-muted-foreground',
      },
      cell: ({ row }) => {
        const orderedQuantity = lookupUnfulfilledOrderItem(
          row.original.orderItemId,
        )?.orderedQuantity;
        return orderedQuantity === undefined
          ? '—'
          : decimalFormatter.format(orderedQuantity);
      },
    }),
    confirmColumnHelper.display({
      id: 'issuedQuantity',
      header: 'Đã giao',
      meta: {
        headerClassName: 'w-20 text-right',
        cellClassName: 'text-right tabular-nums text-muted-foreground',
      },
      cell: ({ row }) => {
        const issuedQuantity = lookupUnfulfilledOrderItem(
          row.original.orderItemId,
        )?.issuedQuantity;
        return issuedQuantity === undefined
          ? '—'
          : decimalFormatter.format(issuedQuantity);
      },
    }),
    confirmColumnHelper.display({
      id: 'remainingQuantity',
      header: 'Còn lại',
      meta: {
        headerClassName: 'w-20 text-right',
        cellClassName: 'text-right tabular-nums text-muted-foreground',
      },
      cell: ({ row }) => {
        const source = lookupUnfulfilledOrderItem(row.original.orderItemId);
        if (!source) return '—';
        const remaining = Math.max(
          0,
          source.orderedQuantity - source.issuedQuantity,
        );
        return decimalFormatter.format(remaining);
      },
    }),
    confirmColumnHelper.accessor('quantity', {
      header: 'SL giao OK',
      meta: {
        headerClassName: 'w-24 text-right',
        cellClassName: 'text-right tabular-nums font-medium text-foreground',
      },
      cell: ({ getValue }) => decimalFormatter.format(getValue() ?? 0),
    }),
    confirmColumnHelper.accessor('ngQuantity', {
      header: 'SL giao NG',
      meta: {
        headerClassName: 'w-24 text-right',
        cellClassName: 'text-right tabular-nums font-medium text-foreground',
      },
      cell: ({ getValue }) => decimalFormatter.format(getValue()),
    }),
    confirmColumnHelper.accessor('note', {
      header: 'Ghi chú',
      meta: {
        headerClassName: 'w-32',
        cellClassName: 'truncate text-muted-foreground',
      },
      cell: ({ getValue }) => getValue() || '—',
    }),
  ]);
}
