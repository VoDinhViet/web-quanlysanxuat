import type { AnyFieldApi } from '@tanstack/react-form';
import { Link } from '@tanstack/react-router';
import { createColumnHelper } from '@tanstack/react-table';
import { Trash2, TriangleAlert } from 'lucide-react';
import { NumericCellInput } from '@/components/shared/primitives/NumericCellInput';
import { TableTextCellInput } from '@/components/shared/primitives/TableTextCellInput';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { UnfulfilledItemImageCell } from '@/features/outbound-orders/components/primitives/UnfulfilledOrderItemCells';
import {
  fulfillmentWarningInputClassNames,
  fulfillmentWarningTextClassNames,
  getFulfillmentWarning,
} from '@/features/outbound-orders/constants/fulfillment-warning';
import type { UpdateOutboundOrderItemValue } from '@/features/outbound-orders/schemas/update-outbound-order.schema';
import { decimalFormatter } from '@/lib/currency';
import type { appTableFeatures } from '@/lib/table-features';
import type { FileResource } from '@/lib/types/file.type';
import type { ItemRef } from '@/lib/types/item.type';
import type { UnitRef } from '@/lib/types/unit.type';
import { cn } from '@/lib/utils';

// Dữ liệu hiển thị (order/job/item/unit + 4 cột tồn kho) cho một dòng đang sửa — không có trong
// form state (schema chỉ giữ 5 field wire, xem update-outbound-order.schema.ts). Nguồn: dòng có
// sẵn lúc tải trang (OutboundOrderItem) hoặc dòng vừa thêm qua popup (UnfulfilledOrderItem) —
// OutboundOrderEditItemsSection.tsx build Map này, khớp theo `orderItemId`.
export type OutboundOrderItemDisplay = {
  order: { id: string; code: string; buyerPoNo: string | null };
  job: { id: string; code: string } | null;
  item: ItemRef;
  image: FileResource | null;
  unit: UnitRef;
  orderedQuantity: number;
  issuedQuantity: number;
  onHandQuantity: number;
  heldQuantity: number;
  availableQuantity: number;
};

const editItemColumnHelper = createColumnHelper<
  typeof appTableFeatures,
  UpdateOutboundOrderItemValue
>();

type BuildOutboundOrderEditItemColumnsArgs = {
  itemsField: AnyFieldApi;
  disabled?: boolean;
  displayByOrderItemId: Map<string, OutboundOrderItemDisplay>;
};

// 4 cột tồn kho (BUG-090, mở rộng theo UI Spec) là snapshot lúc tải trang/lúc thêm dòng — không
// tự tính lại khi người dùng sửa SL tại chỗ, chỉ để tham khảo. Chốt chặn thật (E194) vẫn ở BE lúc
// lưu, xem docs/domains/inventory.md mục "Giao hàng".
export function buildOutboundOrderEditItemColumns({
  itemsField,
  disabled,
  displayByOrderItemId,
}: BuildOutboundOrderEditItemColumnsArgs) {
  function getRowWarning(item: UpdateOutboundOrderItemValue) {
    const display = displayByOrderItemId.get(item.orderItemId);
    if (!display) return undefined;
    return getFulfillmentWarning({
      fulfilledQuantity: (item.quantity ?? 0) + item.ngQuantity,
      orderedQuantity: display.orderedQuantity,
      issuedQuantity: display.issuedQuantity,
    });
  }

  return editItemColumnHelper.columns([
    editItemColumnHelper.display({
      id: 'index',
      header: 'STT',
      meta: { headerClassName: 'w-10' },
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.index + 1}</span>
      ),
    }),
    editItemColumnHelper.display({
      id: 'poJob',
      header: 'PO / Job',
      meta: { headerClassName: 'min-w-24' },
      cell: ({ row }) => {
        const display = displayByOrderItemId.get(row.original.orderItemId);
        if (!display) return '—';
        return (
          <div className="flex flex-col gap-0.5">
            <Link
              to="/manage/orders/$orderId"
              params={{ orderId: display.order.id }}
              className="font-mono text-xs font-medium text-primary hover:underline"
            >
              {display.order.buyerPoNo ?? '—'}
            </Link>
            {display.job ? (
              <Link
                to="/manage/production-jobs/$productionJobId"
                params={{ productionJobId: display.job.id }}
                search={{ tab: 'info' }}
                className="font-mono text-xs text-muted-foreground hover:text-primary hover:underline"
              >
                {display.job.code}
              </Link>
            ) : (
              <span className="text-xs text-muted-foreground">—</span>
            )}
          </div>
        );
      },
    }),
    editItemColumnHelper.display({
      id: 'image',
      header: 'Hình ảnh',
      meta: { headerClassName: 'w-20 text-center' },
      cell: ({ row }) => {
        const display = displayByOrderItemId.get(row.original.orderItemId);
        if (!display) return '—';
        return (
          <UnfulfilledItemImageCell
            image={display.image}
            name={display.item.name}
          />
        );
      },
    }),
    editItemColumnHelper.display({
      id: 'product',
      header: 'Sản phẩm',
      meta: { headerClassName: 'min-w-44' },
      cell: ({ row }) => {
        const display = displayByOrderItemId.get(row.original.orderItemId);
        if (!display) return '—';
        const warning = getRowWarning(row.original);
        return (
          <div className="flex flex-col gap-0.5">
            <span className="text-xs leading-tight font-medium text-foreground">
              {display.item.name}
            </span>
            <div className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
              <span>{display.item.code}</span>
              <span>·</span>
              <span>ĐVT: {display.unit.name}</span>
            </div>
            {warning && (
              <p
                className={cn(
                  'mt-0.5 flex items-center gap-1 text-xs',
                  fulfillmentWarningTextClassNames[warning.tone],
                )}
              >
                <TriangleAlert className="size-3 shrink-0" aria-hidden />
                {warning.message}
              </p>
            )}
          </div>
        );
      },
    }),
    editItemColumnHelper.display({
      id: 'quantity',
      header: () => (
        <>
          SL giao OK <span className="text-destructive">*</span>
        </>
      ),
      meta: { headerClassName: 'w-28 text-right' },
      cell: ({ row }) => {
        const item = row.original;
        const warning = getRowWarning(item);

        return (
          <NumericCellInput
            value={item.quantity}
            min={0}
            disabled={disabled}
            className={
              warning && fulfillmentWarningInputClassNames[warning.tone]
            }
            onValueChange={(value) =>
              itemsField.replaceValue(row.index, { ...item, quantity: value })
            }
          />
        );
      },
    }),
    editItemColumnHelper.display({
      id: 'ngQuantity',
      header: 'SL giao NG',
      meta: { headerClassName: 'w-28 text-right' },
      cell: ({ row }) => {
        const item = row.original;
        const warning = getRowWarning(item);

        return (
          <NumericCellInput
            value={item.ngQuantity}
            min={0}
            disabled={disabled}
            className={
              warning && fulfillmentWarningInputClassNames[warning.tone]
            }
            onValueChange={(value) =>
              itemsField.replaceValue(row.index, {
                ...item,
                ngQuantity: value ?? 0,
              })
            }
          />
        );
      },
    }),
    editItemColumnHelper.display({
      id: 'revision',
      header: 'Rev',
      meta: {
        headerClassName: 'w-16 text-center',
        cellClassName: 'text-center font-mono text-xs',
      },
      cell: ({ row }) => {
        const display = displayByOrderItemId.get(row.original.orderItemId);
        return display?.item.revision ?? '—';
      },
    }),
    editItemColumnHelper.display({
      id: 'orderedQuantity',
      header: 'SL PO',
      meta: {
        headerClassName: 'w-20 text-right',
        cellClassName: 'text-right tabular-nums',
      },
      cell: ({ row }) => {
        const display = displayByOrderItemId.get(row.original.orderItemId);
        return display ? decimalFormatter.format(display.orderedQuantity) : '—';
      },
    }),
    editItemColumnHelper.display({
      id: 'issuedQuantity',
      header: 'Đã giao',
      meta: {
        headerClassName: 'w-20 text-right',
        cellClassName: 'text-right tabular-nums text-muted-foreground',
      },
      cell: ({ row }) => {
        const display = displayByOrderItemId.get(row.original.orderItemId);
        return display ? decimalFormatter.format(display.issuedQuantity) : '—';
      },
    }),
    editItemColumnHelper.display({
      id: 'remainingQuantity',
      header: 'Còn lại',
      meta: {
        headerClassName: 'w-20 text-right',
        cellClassName: 'text-right tabular-nums font-medium',
      },
      cell: ({ row }) => {
        const display = displayByOrderItemId.get(row.original.orderItemId);
        if (!display) return '—';
        const remaining = Math.max(
          0,
          display.orderedQuantity - display.issuedQuantity,
        );
        return decimalFormatter.format(remaining);
      },
    }),
    editItemColumnHelper.display({
      id: 'onHandQuantity',
      header: 'Tồn TP',
      meta: {
        headerClassName: 'w-20 text-right',
        cellClassName: 'text-right tabular-nums text-muted-foreground',
      },
      cell: ({ row }) => {
        const display = displayByOrderItemId.get(row.original.orderItemId);
        if (!display) return '—';
        return (
          <div className="flex flex-col items-end gap-0.5">
            <span>{decimalFormatter.format(display.onHandQuantity)}</span>
            {display.heldQuantity > 0 ? (
              <span className="text-xs text-muted-foreground">
                (Giữ: {decimalFormatter.format(display.heldQuantity)})
              </span>
            ) : null}
          </div>
        );
      },
    }),
    editItemColumnHelper.display({
      id: 'availableQuantity',
      header: 'Có thể giao',
      meta: { headerClassName: 'w-24 text-right', cellClassName: 'text-right' },
      cell: ({ row }) => {
        const display = displayByOrderItemId.get(row.original.orderItemId);
        return (
          <span className="font-medium text-emerald-600 tabular-nums dark:text-emerald-400">
            {display ? decimalFormatter.format(display.availableQuantity) : '—'}
          </span>
        );
      },
    }),
    editItemColumnHelper.display({
      id: 'note',
      header: 'Ghi chú',
      meta: { headerClassName: 'w-36' },
      cell: ({ row }) => {
        const item = row.original;
        return (
          <TableTextCellInput
            value={item.note}
            placeholder="Ghi chú (nếu có)"
            disabled={disabled}
            onValueChange={(value) =>
              itemsField.replaceValue(row.index, { ...item, note: value })
            }
          />
        );
      },
    }),
    editItemColumnHelper.display({
      id: 'actions',
      header: '',
      meta: {
        headerClassName: 'w-12 text-center',
        cellClassName: 'text-center',
      },
      cell: ({ row }) => (
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label={`Bỏ dòng ${row.index + 1}`}
                className="text-muted-foreground hover:border-destructive/30 hover:text-destructive"
                disabled={disabled}
                onClick={() => itemsField.removeValue(row.index)}
              >
                <Trash2 className="size-3.5" />
              </Button>
            }
          />
          <TooltipContent>{`Bỏ dòng ${row.index + 1}`}</TooltipContent>
        </Tooltip>
      ),
    }),
  ]);
}
