import type { AnyFieldApi } from '@tanstack/react-form';
import { Link } from '@tanstack/react-router';
import { createColumnHelper } from '@tanstack/react-table';
import { Trash2 } from 'lucide-react';
import { NumericCellInput } from '@/components/shared/primitives/NumericCellInput';
import { TableTextCellInput } from '@/components/shared/primitives/TableTextCellInput';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { CreateOutboundOrderItemValue } from '@/features/outbound-orders/schemas/create-outbound-order.schema';
import { decimalFormatter } from '@/lib/currency';
import type { appTableFeatures } from '@/lib/table-features';
import type { UnfulfilledOrderItem } from '@/lib/types/outbound-order.type';

const createOutboundOrderItemColumnHelper = createColumnHelper<
  typeof appTableFeatures,
  CreateOutboundOrderItemValue
>();

type BuildCreateOutboundOrderItemColumnsArgs = {
  itemsField: AnyFieldApi;
  disabled?: boolean;
  lookupUnfulfilledOrderItem: (
    orderItemId: string,
  ) => UnfulfilledOrderItem | undefined;
};

// Own useReactTable columns cho bước ② — mỗi ô ghi trực tiếp vào `itemsField` qua row.index, cùng
// idiom CreateOutsourcingReceiptItemsColumns.tsx. Order/Job/Item/Unit/SL đặt không nằm trong item
// value (schema chỉ giữ 5 field gửi BE) — tra lại qua `lookupUnfulfilledOrderItem` (cache React
// Query, xem useUnfulfilledOrderItemLookup). SL giao vượt "SL đặt" vẫn gõ được (không khoá phím);
// dòng cảnh báo dưới ô chỉ là gợi ý hiển thị — BE tự chặn khi tạo phiếu (E193), FE không chặn nút
// submit nữa.
export function buildCreateOutboundOrderItemColumns({
  itemsField,
  disabled,
  lookupUnfulfilledOrderItem,
}: BuildCreateOutboundOrderItemColumnsArgs) {
  return createOutboundOrderItemColumnHelper.columns([
    createOutboundOrderItemColumnHelper.display({
      id: 'index',
      header: 'STT',
      meta: { headerClassName: 'w-10' },
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.index + 1}</span>
      ),
    }),
    createOutboundOrderItemColumnHelper.display({
      id: 'orderCode',
      header: 'PO',
      meta: { headerClassName: 'min-w-24' },
      cell: ({ row }) => {
        const source = lookupUnfulfilledOrderItem(row.original.orderItemId);
        if (!source) return '—';
        return (
          <Link
            to="/manage/orders/$orderId"
            params={{ orderId: source.order.id }}
            className="font-mono text-xs text-primary hover:underline"
          >
            {source.order.buyerPoNo ?? '—'}
          </Link>
        );
      },
    }),
    createOutboundOrderItemColumnHelper.display({
      id: 'jobCode',
      header: 'Job',
      meta: {
        headerClassName: 'min-w-24',
        cellClassName: 'font-mono text-xs text-muted-foreground',
      },
      cell: ({ row }) =>
        lookupUnfulfilledOrderItem(row.original.orderItemId)?.job?.code ?? '—',
    }),
    createOutboundOrderItemColumnHelper.display({
      id: 'item',
      header: 'Chi tiết',
      meta: { headerClassName: 'min-w-40' },
      cell: ({ row }) => {
        const source = lookupUnfulfilledOrderItem(row.original.orderItemId);
        return (
          <div>
            <p className="text-xs font-medium text-foreground">
              {source?.item.name ?? '—'}
            </p>
            <p className="font-mono text-xs text-muted-foreground">
              {source?.item.code}
            </p>
          </div>
        );
      },
    }),
    createOutboundOrderItemColumnHelper.display({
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
    createOutboundOrderItemColumnHelper.display({
      id: 'unitName',
      header: 'ĐVT',
      meta: {
        headerClassName: 'w-14',
        cellClassName: 'text-muted-foreground',
      },
      cell: ({ row }) =>
        lookupUnfulfilledOrderItem(row.original.orderItemId)?.unit.name ?? '—',
    }),
    createOutboundOrderItemColumnHelper.display({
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
    createOutboundOrderItemColumnHelper.display({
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
    createOutboundOrderItemColumnHelper.display({
      id: 'remainingQuantity',
      header: 'Còn lại',
      meta: {
        headerClassName: 'w-20 text-right',
        cellClassName: 'text-right tabular-nums',
      },
      cell: ({ row }) => {
        const source = lookupUnfulfilledOrderItem(row.original.orderItemId);
        if (!source) return '—';
        const remaining = Math.max(
          0,
          source.orderedQuantity - source.issuedQuantity,
        );
        return (
          <span className="font-medium text-foreground">
            {decimalFormatter.format(remaining)}
          </span>
        );
      },
    }),
    createOutboundOrderItemColumnHelper.display({
      id: 'availableQuantity',
      header: 'Tồn khả dụng',
      meta: {
        headerClassName: 'w-24 text-right',
        cellClassName:
          'text-right tabular-nums font-medium text-emerald-600 dark:text-emerald-400',
      },
      cell: ({ row }) => {
        const availableQuantity = lookupUnfulfilledOrderItem(
          row.original.orderItemId,
        )?.availableQuantity;
        return availableQuantity === undefined
          ? '—'
          : decimalFormatter.format(availableQuantity);
      },
    }),
    createOutboundOrderItemColumnHelper.display({
      id: 'quantity',
      header: () => (
        <>
          SL giao OK <span className="text-destructive">*</span>
        </>
      ),
      meta: { headerClassName: 'w-32 text-right' },
      cell: ({ row }) => {
        const item = row.original;
        const source = lookupUnfulfilledOrderItem(item.orderItemId);
        const remaining = source
          ? Math.max(0, source.orderedQuantity - source.issuedQuantity)
          : undefined;
        const deliveredQuantity = (item.quantity ?? 0) + item.ngQuantity;
        const exceedsRemaining =
          remaining !== undefined && deliveredQuantity > remaining;
        const exceedsAvailable =
          source !== undefined && deliveredQuantity > source.availableQuantity;

        return (
          <div>
            <NumericCellInput
              value={item.quantity}
              min={0}
              disabled={disabled}
              onValueChange={(value) =>
                itemsField.replaceValue(row.index, { ...item, quantity: value })
              }
            />
            {exceedsRemaining ? (
              <p className="mt-1 text-right text-xs text-destructive">
                Vượt SL còn lại ({decimalFormatter.format(remaining)})
              </p>
            ) : exceedsAvailable ? (
              <p className="mt-1 text-right text-xs text-amber-600 dark:text-amber-400">
                Vượt tồn khả dụng (
                {decimalFormatter.format(source.availableQuantity)})
              </p>
            ) : null}
          </div>
        );
      },
    }),
    createOutboundOrderItemColumnHelper.display({
      id: 'ngQuantity',
      header: 'SL giao NG',
      meta: { headerClassName: 'w-28 text-right' },
      cell: ({ row }) => {
        const item = row.original;

        return (
          <NumericCellInput
            value={item.ngQuantity}
            min={0}
            disabled={disabled}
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
    createOutboundOrderItemColumnHelper.display({
      id: 'note',
      header: 'Ghi chú',
      meta: { headerClassName: 'w-40' },
      cell: ({ row }) => {
        const item = row.original;
        const source = lookupUnfulfilledOrderItem(item.orderItemId);
        const inputId = `do-note-${row.index}`;
        return (
          <>
            <label htmlFor={inputId} className="sr-only">
              Ghi chú — {source?.item.name}
            </label>
            <TableTextCellInput
              id={inputId}
              value={item.note}
              placeholder="Ghi chú (nếu có)"
              disabled={disabled}
              onValueChange={(value) =>
                itemsField.replaceValue(row.index, { ...item, note: value })
              }
            />
          </>
        );
      },
    }),
    createOutboundOrderItemColumnHelper.display({
      id: 'actions',
      header: 'Thao tác',
      meta: {
        headerClassName: 'w-14 text-center',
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
