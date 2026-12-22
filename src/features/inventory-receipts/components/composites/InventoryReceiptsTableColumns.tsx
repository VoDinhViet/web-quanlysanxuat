import { Link } from '@tanstack/react-router';
import { createColumnHelper } from '@tanstack/react-table';
import { format, parseISO } from 'date-fns';
import { PartnerSuppliedBadge } from '@/components/shared/primitives/PartnerSuppliedBadge';
import {
  InventoryReceiptItemTypeBadge,
  InventoryReceiptStatusBadge,
  ReceiptBillingStatusBadge,
} from '@/features/inventory-receipts/components/primitives/InventoryReceiptBadges';
import {
  InventoryReceiptActionsCell,
  PurchaseOrderLinks,
  SupplierLink,
} from '@/features/inventory-receipts/components/primitives/InventoryReceiptTableCells';
import type { appTableFeatures } from '@/lib/table-features';
import { vnZone } from '@/lib/time';
import type { InventoryReceipt } from '@/lib/types/inventory-receipt.type';
import {
  inventoryReceiptTypeLabels,
  ReceiptStockKind,
} from '@/lib/types/inventory-receipt.type';

const col = createColumnHelper<typeof appTableFeatures, InventoryReceipt>();

export const inventoryReceiptsColumns = col.columns([
  col.display({
    id: 'stt',
    header: 'STT',
    meta: {
      headerClassName: 'w-12 text-center',
      cellClassName: 'text-center text-muted-foreground',
    },
    cell: ({ row }) => row.index + 1,
  }),

  col.accessor('code', {
    header: 'Mã phiếu nhập',
    meta: { headerClassName: 'min-w-32' },
    cell: ({ getValue, row }) => (
      <div className="flex items-center gap-2">
        <Link
          to={
            row.original.stockKind === ReceiptStockKind.FINISHED_GOODS
              ? '/manage/finished-goods-receipts/$inventoryReceiptId'
              : '/manage/inventory-receipts/$inventoryReceiptId'
          }
          params={{ inventoryReceiptId: row.original.id }}
          className="font-mono text-xs font-medium text-primary hover:underline"
        >
          {getValue()}
        </Link>
        {row.original.suppliedBy === 'PARTNER' ? (
          <PartnerSuppliedBadge />
        ) : null}
      </div>
    ),
  }),

  col.display({
    id: 'purchaseOrder',
    header: 'Mã đơn đặt hàng NCC',
    meta: { headerClassName: 'min-w-32' },
    cell: ({ row }) =>
      row.original.purchaseOrders.length > 0 ? (
        <PurchaseOrderLinks purchaseOrders={row.original.purchaseOrders} />
      ) : (
        <span className="text-xs text-muted-foreground">—</span>
      ),
  }),

  col.accessor('poOrReason', {
    header: 'PO / Lý do',
    meta: { headerClassName: 'min-w-40' },
    cell: ({ getValue }) => {
      const poOrReason = getValue();
      return poOrReason ? (
        <span
          className="line-clamp-2 max-w-64 text-xs text-wrap"
          title={poOrReason}
        >
          {poOrReason}
        </span>
      ) : (
        <span className="text-xs text-muted-foreground">—</span>
      );
    },
  }),

  col.accessor('receiptDate', {
    header: 'Ngày nhập',
    meta: {
      headerClassName: 'min-w-28 text-center',
      cellClassName: 'text-center',
    },
    // `receiptDate` là cột `date` thuần (không có giờ) — đọc theo zone "utc" để tránh lùi/lên
    // một ngày do offset múi giờ cục bộ, cùng cách UpdateOrderForm.tsx đọc orderDate/dueDate.
    cell: ({ getValue }) =>
      format(parseISO(getValue(), { in: vnZone }), 'dd/MM/yyyy'),
  }),

  col.accessor('receiptType', {
    header: 'Loại phiếu',
    meta: { headerClassName: 'min-w-32' },
    cell: ({ getValue }) => inventoryReceiptTypeLabels[getValue()],
  }),

  col.accessor('stockKind', {
    id: 'itemType',
    header: 'Loại hàng',
    meta: { headerClassName: 'min-w-28' },
    cell: ({ getValue }) => (
      <InventoryReceiptItemTypeBadge stockKind={getValue()} />
    ),
  }),

  col.display({
    id: 'supplier',
    header: 'Nhà cung cấp',
    meta: { headerClassName: 'min-w-44' },
    cell: ({ row }) =>
      row.original.supplier ? (
        <SupplierLink supplier={row.original.supplier} />
      ) : (
        <span className="text-xs text-muted-foreground">—</span>
      ),
  }),

  col.accessor('status', {
    header: 'Trạng thái',
    meta: {
      headerClassName: 'min-w-32 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue }) => <InventoryReceiptStatusBadge status={getValue()} />,
  }),

  col.accessor('billingStatus', {
    header: 'Thanh toán',
    meta: {
      headerClassName: 'min-w-32 text-center',
      cellClassName: 'text-center',
    },
    cell: ({ getValue }) => {
      const billingStatus = getValue();
      if (!billingStatus)
        return <span className="text-xs text-muted-foreground">—</span>;
      return <ReceiptBillingStatusBadge status={billingStatus} />;
    },
  }),

  col.display({
    id: 'actions',
    header: 'Thao tác',
    meta: {
      headerClassName: 'min-w-36 text-center',
      cellClassName: 'font-normal',
    },
    cell: ({ row }) => <InventoryReceiptActionsCell receipt={row.original} />,
  }),
]);
