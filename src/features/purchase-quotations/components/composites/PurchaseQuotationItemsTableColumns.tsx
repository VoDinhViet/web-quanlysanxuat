import { DangerTriangle } from '@solar-icons/react';
import { createColumnHelper } from '@tanstack/react-table';
import { PurchaseRequestItemImageCell } from '@/components/shared/primitives/PurchaseRequestItemImageCell';

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { decimalFormatter } from '@/lib/currency';
import type { appTableFeatures } from '@/lib/table-features';
import type { PurchaseQuotationItemDetail } from '@/lib/types/purchase-quotation.type';

const purchaseQuotationItemColumnHelper = createColumnHelper<
  typeof appTableFeatures,
  PurchaseQuotationItemDetail
>();

// Read-only twin of QuotationItemsListColumns.tsx's outer columns — no "Thao tác"
// column and no inputs, so this is a plain module-level array rather than a factory (no
// per-instance state to close over, unlike the create-flow version).
export const purchaseQuotationItemsColumns =
  purchaseQuotationItemColumnHelper.columns([
    purchaseQuotationItemColumnHelper.display({
      id: 'index',
      header: 'STT',
      meta: {
        headerClassName: 'w-10 text-center',
        cellClassName: 'text-center',
      },
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.index + 1}</span>
      ),
    }),
    purchaseQuotationItemColumnHelper.display({
      id: 'image',
      header: 'Hình ảnh',
      meta: {
        headerClassName: 'w-16 text-center',
        cellClassName: 'text-center',
      },
      cell: ({ row }) => (
        <PurchaseRequestItemImageCell
          image={row.original.image ?? row.original.item.image}
          name={row.original.item.name}
        />
      ),
    }),
    purchaseQuotationItemColumnHelper.accessor((row) => row.item.code, {
      id: 'itemCode',
      header: 'Mã VT',
      meta: {
        headerClassName: 'w-32',
        cellClassName: 'font-mono text-xs font-medium text-primary',
      },
    }),
    purchaseQuotationItemColumnHelper.accessor((row) => row.item.name, {
      id: 'itemName',
      header: 'Tên vật tư',
    }),
    purchaseQuotationItemColumnHelper.accessor((row) => row.item.unit.name, {
      id: 'unit',
      header: 'ĐVT',
      meta: { headerClassName: 'w-16' },
    }),
    // Tổng SL đề xuất của mọi dòng ĐXMH đã gộp vào vật tư này — chi tiết từng dòng xem bảng con
    // "Nguồn ĐXMH" (PurchaseQuotationAllocationsTable.tsx).
    purchaseQuotationItemColumnHelper.display({
      id: 'requestedQuantity',
      header: 'SL yêu cầu',
      meta: {
        headerClassName: 'w-24 text-right',
        cellClassName: 'text-right tabular-nums',
      },
      cell: ({ row }) =>
        row.original.allocations.reduce(
          (sum, allocation) => sum + allocation.purchaseRequestItem.quantity,
          0,
        ),
    }),
    purchaseQuotationItemColumnHelper.display({
      id: 'quantity',
      header: 'SL báo giá',
      meta: {
        headerClassName: 'w-28 text-right',
        cellClassName: 'text-right tabular-nums font-medium',
      },
      cell: ({ row }) => {
        const requestedQuantity = row.original.allocations.reduce(
          (sum, allocation) => sum + allocation.purchaseRequestItem.quantity,
          0,
        );
        const isOver = row.original.quantity > requestedQuantity;
        const diff = row.original.quantity - requestedQuantity;

        if (!isOver) {
          return row.original.quantity;
        }

        return (
          <Tooltip>
            <TooltipTrigger
              render={
                <span className="inline-flex items-center justify-end gap-1 font-medium text-warning">
                  <DangerTriangle className="size-3.5 shrink-0" />
                  {decimalFormatter.format(row.original.quantity)}
                </span>
              }
            />
            <TooltipContent>
              {`SL báo giá lớn hơn SL yêu cầu (${decimalFormatter.format(row.original.quantity)}/${decimalFormatter.format(requestedQuantity)}, vượt +${decimalFormatter.format(diff)})`}
            </TooltipContent>
          </Tooltip>
        );
      },
    }),
  ]);
