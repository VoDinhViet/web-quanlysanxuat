import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import {
  createColumnHelper,
  flexRender,
  useTable,
} from '@tanstack/react-table';
import { Loader2, PackageSearch } from 'lucide-react';
import { useMemo, useState } from 'react';
import { NumericFormat } from 'react-number-format';
import { toast } from 'sonner';
import { ItemImageCell } from '@/components/shared/primitives/ItemImageCell';
import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { updateInventoryRequisition } from '@/features/inventory-requisitions/api/server-functions/update-inventory-requisition.api';
import { resolveMaxRequisitionQuantity } from '@/features/inventory-requisitions/schemas/create-inventory-requisition.schema';
import { useHasPermission } from '@/hooks/use-permissions';
import { decimalFormatter } from '@/lib/currency';
import { appTableFeatures } from '@/lib/table-features';
import type {
  InventoryRequisitionDetail,
  InventoryRequisitionItem,
} from '@/lib/types/inventory-requisition.type';
import { InventoryRequisitionStatus } from '@/lib/types/inventory-requisition.type';

const col = createColumnHelper<
  typeof appTableFeatures,
  InventoryRequisitionItem
>();
function buildItemColumns(
  detail: InventoryRequisitionDetail,
  editable: boolean,
) {
  return col.columns([
    col.display({
      id: 'stt',
      header: 'STT',
      meta: {
        headerClassName: 'w-12 text-center',
        cellClassName: 'text-center text-muted-foreground',
      },
      cell: ({ row }) => row.index + 1,
    }),

    col.display({
      id: 'image',
      header: 'Hình ảnh',
      meta: {
        headerClassName: 'w-20 text-center',
        cellClassName: 'py-2 text-center',
      },
      cell: ({ row }) => (
        <ItemImageCell
          image={row.original.image}
          name={row.original.item.name}
        />
      ),
    }),

    col.accessor('item.code', {
      header: 'Mã VT',
      meta: { headerClassName: 'min-w-28' },
      cell: ({ getValue }) => (
        <span className="font-mono text-xs font-medium">{getValue()}</span>
      ),
    }),

    col.accessor('item.name', {
      header: 'Tên VT',
      meta: { headerClassName: 'min-w-48' },
    }),

    col.accessor('unit.name', {
      header: 'ĐVT',
      meta: {
        headerClassName: 'w-16',
        cellClassName: 'text-muted-foreground',
      },
    }),

    col.accessor('bomQuantity', {
      header: 'SL BOM',
      meta: {
        headerClassName: 'min-w-20 text-right',
        cellClassName: 'text-right tabular-nums text-muted-foreground',
      },
      cell: ({ getValue }) => {
        const value = getValue();
        return value !== null ? decimalFormatter.format(value) : '—';
      },
    }),

    col.accessor('issuedQuantity', {
      header: 'Đã lãnh',
      meta: {
        headerClassName: 'min-w-20 text-right',
        cellClassName: 'text-right tabular-nums text-muted-foreground',
      },
      cell: ({ row, getValue }) => {
        const value = getValue();
        if (value === null) return '—';
        const awaitingIssueQuantity = row.original.awaitingIssueQuantity ?? 0;

        return (
          <div>
            {decimalFormatter.format(value)}
            {awaitingIssueQuantity > 0 && (
              <p className="text-xs">
                {decimalFormatter.format(awaitingIssueQuantity)} chờ xuất
              </p>
            )}
          </div>
        );
      },
    }),

    col.accessor('onHand', {
      header: 'Tồn thực tế',
      meta: {
        headerClassName: 'min-w-24 text-right',
        cellClassName: 'text-right tabular-nums',
      },
      cell: ({ getValue }) => decimalFormatter.format(getValue()),
    }),

    col.accessor('reservedQuantity', {
      header: 'Đã giữ',
      meta: {
        headerClassName: 'min-w-20 text-right',
        cellClassName: 'text-right tabular-nums text-muted-foreground',
      },
      cell: ({ getValue }) => decimalFormatter.format(getValue()),
    }),

    col.accessor('issuableQuantity', {
      header: 'Có thể lãnh',
      meta: {
        headerClassName: 'min-w-24 text-right',
        cellClassName: 'text-right tabular-nums font-medium text-foreground',
      },
      cell: ({ row }) => (
        <IssuableQuantityCell
          item={row.original}
          detail={detail}
          editable={editable}
        />
      ),
    }),

    col.accessor('availableQuantity', {
      header: 'Khả dụng',
      meta: {
        headerClassName: 'min-w-24 text-right',
        cellClassName: 'text-right tabular-nums text-muted-foreground',
      },
      cell: ({ getValue }) => {
        const value = getValue();
        return (
          <span className={value < 0 ? 'font-medium text-destructive' : ''}>
            {decimalFormatter.format(value)}
          </span>
        );
      },
    }),

    col.accessor('quantity', {
      header: 'SL lãnh',
      meta: {
        headerClassName: 'min-w-28 text-right',
        cellClassName: 'text-right tabular-nums font-medium text-primary',
      },
      cell: ({ row }) => (
        <InventoryRequisitionQuantityCell
          item={row.original}
          detail={detail}
          editable={editable}
        />
      ),
    }),

    col.accessor('note', {
      header: 'Ghi chú',
      meta: { headerClassName: 'min-w-36' },
      cell: ({ getValue }) => getValue() ?? '—',
    }),
  ]);
}

type InventoryRequisitionItemsSectionProps = {
  detail: InventoryRequisitionDetail;
};

export function InventoryRequisitionItemsSection({
  detail,
}: InventoryRequisitionItemsSectionProps) {
  const canUpdate = useHasPermission('inventory-requisitions:update');
  const editableStatuses: InventoryRequisitionStatus[] = [
    InventoryRequisitionStatus.DRAFT,
    InventoryRequisitionStatus.REJECTED,
  ];
  const editable = canUpdate && editableStatuses.includes(detail.status);

  const columns = useMemo(
    () => buildItemColumns(detail, editable),
    [detail, editable],
  );

  const table = useTable({
    data: detail.items,
    columns,
    getRowId: (requisitionItem) => requisitionItem.id,
    features: appTableFeatures,
  });

  const totalQuantity = detail.items.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );

  return (
    <div className="border-b border-border not-first:border-t">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/30 px-4 py-3 sm:px-5">
        <h3 className="flex items-center gap-2 text-xs font-medium tracking-wide text-foreground uppercase">
          <PackageSearch className="size-3.5 text-muted-foreground" />
          Danh sách vật tư lãnh ({detail.items.length})
        </h3>
        {editable && (
          <span className="text-xs text-muted-foreground">
            * Bấm vào ô SL lãnh hoặc bấm số &quot;Có thể lãnh&quot; để điền
            nhanh
          </span>
        )}
      </div>

      {detail.items.length === 0 ? (
        <TableEmpty
          icon={PackageSearch}
          title="Chưa có vật tư nào"
          description="Phiếu lãnh vật tư này chưa có dòng vật tư nào."
        />
      ) : (
        <div className="overflow-x-auto">
          <Table aria-label="Danh sách vật tư lãnh">
            <TableHeader className="[&>tr]:h-12 [&>tr]:hover:bg-muted/45">
              <TableRow>
                {table.getFlatHeaders().map((header) => (
                  <TableHead
                    key={header.id}
                    className={header.column.columnDef.meta?.headerClassName}
                  >
                    {!header.isPlaceholder &&
                      flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="h-14 bg-card hover:bg-muted/25"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={cell.column.columnDef.meta?.cellClassName}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {detail.items.length > 0 && (
        <div className="flex flex-wrap items-center justify-end gap-6 border-t border-border bg-muted/20 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-medium tracking-wide text-muted-foreground uppercase">
              Tổng SL lãnh:
            </span>
            <span className="font-medium text-foreground tabular-nums">
              {decimalFormatter.format(totalQuantity)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function IssuableQuantityCell({
  item,
  detail,
  editable,
}: {
  item: InventoryRequisitionItem;
  detail: InventoryRequisitionDetail;
  editable: boolean;
}) {
  const queryClient = useQueryClient();
  const updateRequisitionFn = useServerFn(updateInventoryRequisition);
  const issuable = item.issuableQuantity;
  const maxQuantity = resolveMaxRequisitionQuantity(item);

  const { mutate: quickFill, isPending } = useMutation({
    mutationFn: () => {
      const nextItems = detail.items.map((row) => ({
        itemId: row.item.id,
        quantity: row.id === item.id ? maxQuantity : row.quantity,
        note: row.note,
      }));
      return updateRequisitionFn({
        data: {
          requisitionId: detail.id,
          items: nextItems,
        },
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['inventory-requisitions'],
      });
      toast.success(
        `Đã cập nhật SL lãnh của ${item.item.code}: ${decimalFormatter.format(maxQuantity)}`,
      );
    },
    onError: (error) => toast.error(error.message),
  });

  if (!editable || maxQuantity <= 0 || maxQuantity === item.quantity) {
    return <span>{decimalFormatter.format(issuable)}</span>;
  }

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => quickFill()}
      className="inline-flex items-center gap-1 font-medium text-foreground underline decoration-dotted underline-offset-2 hover:text-primary disabled:opacity-50"
      title={`Bấm để điền nhanh số lượng lãnh tối đa: ${decimalFormatter.format(maxQuantity)}`}
    >
      {decimalFormatter.format(issuable)}
    </button>
  );
}

function InventoryRequisitionQuantityCell({
  item,
  detail,
  editable,
}: {
  item: InventoryRequisitionItem;
  detail: InventoryRequisitionDetail;
  editable: boolean;
}) {
  const queryClient = useQueryClient();
  const updateRequisitionFn = useServerFn(updateInventoryRequisition);
  const [draftQuantity, setDraftQuantity] = useState<number | null>(null);
  const value = draftQuantity ?? item.quantity;

  const { mutate: save, isPending } = useMutation({
    mutationFn: (nextQuantity: number) => {
      const nextItems = detail.items.map((row) => ({
        itemId: row.item.id,
        quantity: row.id === item.id ? nextQuantity : row.quantity,
        note: row.note,
      }));
      return updateRequisitionFn({
        data: {
          requisitionId: detail.id,
          items: nextItems,
        },
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['inventory-requisitions'],
      });
      setDraftQuantity(null);
      toast.success(`Đã cập nhật số lượng lãnh của ${item.item.code}`);
    },
    onError: (error) => {
      toast.error(error.message);
      setDraftQuantity(null);
    },
  });

  if (!editable) {
    return (
      <span className="font-medium text-primary tabular-nums">
        {decimalFormatter.format(item.quantity)}
      </span>
    );
  }

  const handleCommit = () => {
    if (value === item.quantity) {
      setDraftQuantity(null);
      return;
    }

    if (!(value > 0)) {
      toast.error('Số lượng lãnh phải lớn hơn 0.');
      setDraftQuantity(null);
      return;
    }

    const maxQuantity = resolveMaxRequisitionQuantity(item);
    if (value > maxQuantity) {
      toast.error(
        `Số lượng lãnh không được vượt quá số lượng được lãnh tối đa (${decimalFormatter.format(maxQuantity)}).`,
      );
      setDraftQuantity(null);
      return;
    }

    save(value);
  };

  return (
    <div className="flex items-center justify-end gap-1.5">
      <NumericFormat
        customInput={Input}
        className="h-8 w-24 text-right text-xs font-medium text-primary tabular-nums"
        value={value}
        thousandSeparator="."
        decimalSeparator=","
        decimalScale={4}
        allowNegative={false}
        disabled={isPending}
        onValueChange={(values, sourceInfo) => {
          if (sourceInfo.source === 'event') {
            setDraftQuantity(values.floatValue ?? 0);
          }
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.currentTarget.blur();
          }
        }}
        onBlur={handleCommit}
        aria-label={`Số lượng lãnh cho ${item.item.name}`}
      />
      {isPending && (
        <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
      )}
    </div>
  );
}
