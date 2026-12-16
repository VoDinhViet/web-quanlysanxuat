import { createColumnHelper } from '@tanstack/react-table';
import { format, parseISO } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { currencySymbols, decimalFormatter } from '@/lib/currency';
import type { appTableFeatures } from '@/lib/table-features';
import { vnZone } from '@/lib/time';
import type { PurchaseOrder } from '@/lib/types/purchase-order.type';
import {
  PurchaseOrderProgress,
  purchaseOrderProgressLabels,
} from '@/lib/types/purchase-order.type';
import { cn } from '@/lib/utils';

// Local, temporary copy of PurchaseOrderProgressBadge's palette (purchase-orders/components/
// PurchaseOrderBadges.tsx) — a picker column can't import another feature's components/ (see
// architecture.md's cross-feature import rule). Collapses into the shared StatusBadge kit
// component once inventory-receipts migrates to it.
type ProgressBadgeStyle = { badge: string; dot: string };

const purchaseOrderProgressStyles: Record<
  PurchaseOrderProgress,
  ProgressBadgeStyle
> = {
  [PurchaseOrderProgress.PENDING_CONFIRMATION]: {
    badge: 'bg-warning-soft text-warning-ink',
    dot: 'bg-amber-500 dark:bg-amber-400',
  },
  [PurchaseOrderProgress.ORDERED]: {
    badge: 'bg-info-soft text-info-ink',
    dot: 'bg-blue-500 dark:bg-blue-400',
  },
  [PurchaseOrderProgress.RECEIVING]: {
    badge: 'bg-warning-soft text-warning-ink',
    dot: 'bg-amber-500 dark:bg-amber-400',
  },
  [PurchaseOrderProgress.COMPLETED]: {
    badge: 'bg-success/10 text-success',
    dot: 'bg-success',
  },
  [PurchaseOrderProgress.CANCELLED]: {
    badge: 'bg-destructive/10 text-destructive',
    dot: 'bg-destructive',
  },
};

function PurchaseOrderProgressBadge({
  progress,
}: {
  progress: PurchaseOrderProgress;
}) {
  const { badge, dot } = purchaseOrderProgressStyles[progress];

  return (
    <Badge variant="outline" className={cn(badge)}>
      <span className={cn('size-1.5 rounded-full', dot)} />
      {purchaseOrderProgressLabels[progress]}
    </Badge>
  );
}

const purchaseOrderPickerColumnHelper = createColumnHelper<
  typeof appTableFeatures,
  PurchaseOrder
>();

type PickerSupplierLock = {
  selectedPurchaseOrderIds: string[];
  // NCC của các PO đã chọn; rỗng khi chưa chọn PO nào hoặc PO đã chọn chưa tải xong.
  lockedSupplierId: string;
};

// Một phiếu chỉ gộp PO cùng NCC. Khi đã có PO được chọn mà NCC chưa biết (đang tải), khóa luôn mọi
// PO chưa chọn để không lọt PO khác NCC trong lúc chờ.
export function isOtherSupplierPurchaseOrder(
  purchaseOrder: PurchaseOrder,
  { selectedPurchaseOrderIds, lockedSupplierId }: PickerSupplierLock,
) {
  if (selectedPurchaseOrderIds.length === 0) return false;
  if (lockedSupplierId === '') {
    return !selectedPurchaseOrderIds.includes(purchaseOrder.id);
  }
  return purchaseOrder.supplier.id !== lockedSupplierId;
}

type PickerColumnsOptions = PickerSupplierLock & {
  disabled: boolean;
  onToggle: (purchaseOrderId: string, checked: boolean) => void;
};

// Own useReactTable columns for bước ① — tick chọn nhiều PO cùng NCC, rút gọn từ
// PurchaseOrdersTableColumns.tsx (bỏ RFQ nguồn/PR nguồn/người phụ trách/thao tác — không cần
// thiết ở bước chọn PO của wizard này).
export function buildCreateInventoryReceiptPurchasePickerColumns({
  selectedPurchaseOrderIds,
  lockedSupplierId,
  disabled,
  onToggle,
}: PickerColumnsOptions) {
  return purchaseOrderPickerColumnHelper.columns([
    purchaseOrderPickerColumnHelper.display({
      id: 'select',
      header: () => <span className="sr-only">Chọn PO</span>,
      meta: { headerClassName: 'w-10' },
      cell: ({ row }) => {
        const isOtherSupplier = isOtherSupplierPurchaseOrder(row.original, {
          selectedPurchaseOrderIds,
          lockedSupplierId,
        });
        return (
          <Checkbox
            checked={selectedPurchaseOrderIds.includes(row.original.id)}
            disabled={disabled || isOtherSupplier}
            onCheckedChange={(checked) => onToggle(row.original.id, checked)}
            aria-label={`Chọn PO ${row.original.code}`}
            title={
              isOtherSupplier
                ? 'Một phiếu chỉ gộp các PO cùng nhà cung cấp'
                : undefined
            }
          />
        );
      },
    }),
    purchaseOrderPickerColumnHelper.accessor('code', {
      header: 'Mã PO',
      meta: { headerClassName: 'min-w-28' },
      cell: ({ getValue }) => (
        <span className="font-mono font-medium text-primary">{getValue()}</span>
      ),
    }),
    purchaseOrderPickerColumnHelper.accessor((row) => row.supplier.name, {
      id: 'supplier',
      header: 'Nhà cung cấp',
      meta: { headerClassName: 'min-w-40' },
    }),
    purchaseOrderPickerColumnHelper.accessor('orderDate', {
      header: 'Ngày đặt',
      meta: {
        headerClassName: 'min-w-28 text-center',
        cellClassName: 'text-center',
      },
      cell: ({ getValue }) =>
        format(parseISO(getValue(), { in: vnZone }), 'dd/MM/yyyy'),
    }),
    purchaseOrderPickerColumnHelper.accessor('expectedDate', {
      header: 'Ngày giao dự kiến',
      meta: {
        headerClassName: 'min-w-32 text-center',
        cellClassName: 'text-center',
      },
      cell: ({ getValue }) => {
        const value = getValue();
        return value
          ? format(parseISO(value, { in: vnZone }), 'dd/MM/yyyy')
          : '—';
      },
    }),
    purchaseOrderPickerColumnHelper.accessor('totalAmount', {
      header: 'Giá trị',
      meta: {
        headerClassName: 'min-w-28 text-right',
        cellClassName: 'text-right font-medium text-foreground tabular-nums',
      },
      cell: ({ row, getValue }) =>
        `${decimalFormatter.format(getValue())} ${currencySymbols[row.original.currency]}`,
    }),
    purchaseOrderPickerColumnHelper.accessor('progress', {
      header: 'Trạng thái',
      meta: {
        headerClassName: 'min-w-32 text-center',
        cellClassName: 'text-center',
      },
      cell: ({ getValue }) => (
        <PurchaseOrderProgressBadge progress={getValue()} />
      ),
    }),
  ]);
}
