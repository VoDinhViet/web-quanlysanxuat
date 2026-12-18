import { Gallery } from '@solar-icons/react';
import { createColumnHelper } from '@tanstack/react-table';
import { Trash2 } from 'lucide-react';

import { ZoomableImage } from '@/components/shared/composites/ZoomableImage';
import { DisabledAction } from '@/components/shared/primitives/DisabledAction';
import { RowActions } from '@/components/shared/primitives/RowActions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DeleteProductionJobIssueDialog } from '@/features/production-jobs/components/composites/DeleteProductionJobIssueDialog';
import { ProductionJobIssueQuantityCell } from '@/features/production-jobs/components/composites/ProductionJobIssueQuantityCell';
import { decimalFormatter } from '@/lib/currency';
import type { appTableFeatures } from '@/lib/table-features';
import { suppliedByPartyLabels } from '@/lib/types/bom-line.type';
import type { ProductionJobIssue } from '@/lib/types/production-job.type';
import { cn } from '@/lib/utils';

const col = createColumnHelper<typeof appTableFeatures, ProductionJobIssue>();

type BuildProductionJobBomColumnsOptions = {
  productionJobId: string;
  // Job PENDING: quantity is edited inline and lines can be deleted; otherwise both stay read-only.
  isEditable: boolean;
};

// Cột "Đã lãnh" và "Còn lại" đọc từ GET /production-jobs/:jobId/bom (kết nối tiến độ xuất kho).
export function buildProductionJobBomColumns({
  productionJobId,
  isEditable,
}: BuildProductionJobBomColumnsOptions) {
  return col.columns([
    col.display({
      id: 'index',
      header: 'STT',
      meta: {
        headerClassName: 'w-14 text-center font-semibold text-foreground',
        cellClassName: 'py-3 text-center font-mono text-muted-foreground',
      },
      cell: ({ row }) => row.index + 1,
    }),
    col.display({
      id: 'image',
      header: 'Ảnh',
      meta: {
        headerClassName: 'w-16 font-semibold text-foreground',
        cellClassName: 'py-3',
      },
      cell: ({ row }) => (
        <div className="flex size-9 items-center justify-center overflow-hidden rounded-md border border-border/60 bg-muted/40">
          {row.original.image ? (
            <ZoomableImage
              image={row.original.image}
              alt={row.original.item.name}
            />
          ) : (
            <Gallery className="size-4 text-muted-foreground/50" />
          )}
        </div>
      ),
    }),
    col.accessor((row) => row.item.code, {
      id: 'code',
      header: 'Mã vật tư',
      meta: {
        headerClassName: 'w-32 font-semibold text-foreground',
        cellClassName: 'py-3 font-mono font-medium text-foreground',
      },
    }),
    col.accessor((row) => row.item.name, {
      id: 'name',
      header: 'Tên vật tư',
      meta: {
        headerClassName: 'min-w-44 font-semibold text-foreground',
        cellClassName: 'py-3 font-medium text-foreground',
      },
    }),
    col.accessor('usages', {
      header: 'Dùng ở',
      meta: {
        headerClassName: 'min-w-44 font-semibold text-foreground',
        cellClassName: 'py-3',
      },
      cell: ({ getValue }) => {
        const usages = getValue();

        if (usages.length === 0) {
          return <span className="text-muted-foreground">—</span>;
        }

        // Quantities matter only when the supply is split over several places.
        return (
          <ul className="space-y-1.5 text-xs">
            {usages.map((usage) => (
              <li key={usage.id}>
                <div className="flex items-center gap-1.5 whitespace-nowrap">
                  <span className="font-mono text-foreground">
                    {[usage.productCode, usage.productRevision]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                  {usages.length > 1 ? (
                    <span className="text-muted-foreground tabular-nums">
                      × {decimalFormatter.format(usage.plannedQuantity)}
                    </span>
                  ) : null}
                  {usage.suppliedBy === 'PARTNER' ? (
                    <Badge variant="warning">
                      {suppliedByPartyLabels.PARTNER}
                    </Badge>
                  ) : null}
                </div>
                {usage.operationName ? (
                  <div className="text-muted-foreground">
                    {usage.operationName}
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        );
      },
    }),
    col.accessor((row) => row.unit.name, {
      id: 'unit',
      header: 'ĐVT',
      meta: {
        headerClassName: 'w-20 font-semibold text-foreground',
        cellClassName: 'py-3 text-muted-foreground',
      },
    }),
    col.accessor('requiredQty', {
      header: 'SL cần',
      meta: {
        headerClassName: 'w-32 text-right font-semibold text-foreground',
        cellClassName: 'py-3 text-right',
      },
      cell: ({ row }) => (
        <ProductionJobIssueQuantityCell
          productionJobId={productionJobId}
          issue={row.original}
          isEditable={isEditable}
        />
      ),
    }),
    col.accessor('onHand', {
      header: 'Tồn kho',
      meta: {
        headerClassName: 'w-28 text-right font-semibold text-foreground',
        cellClassName: 'py-3 text-right tabular-nums',
      },
      cell: ({ getValue }) => (
        <span className="font-medium tabular-nums">
          {decimalFormatter.format(getValue())}
        </span>
      ),
    }),
    col.accessor('availableQuantity', {
      header: 'Khả dụng',
      meta: {
        headerClassName: 'w-28 text-right font-semibold text-foreground',
        cellClassName: 'py-3 text-right tabular-nums',
      },
      cell: ({ getValue }) => {
        const available = getValue();

        return (
          <span
            className={cn(
              'font-medium tabular-nums',
              available <= 0 ? 'font-medium text-destructive' : 'text-success',
            )}
          >
            {decimalFormatter.format(available)}
          </span>
        );
      },
    }),
    col.accessor('issuedQuantity', {
      header: 'Đã lãnh',
      meta: {
        headerClassName: 'w-28 text-right font-semibold text-foreground',
        cellClassName: 'py-3 text-right tabular-nums',
      },
      cell: ({ row, getValue }) => {
        const issued = getValue();
        const required = row.original.requiredQty;
        const isFullyIssued = issued >= required && required > 0;

        return (
          <span
            className={cn(
              'font-medium tabular-nums',
              isFullyIssued
                ? 'font-medium text-success'
                : issued > 0
                  ? 'font-medium text-amber-600 dark:text-amber-400'
                  : 'text-muted-foreground',
            )}
          >
            {decimalFormatter.format(issued)}
          </span>
        );
      },
    }),
    col.accessor('remainingQuantity', {
      header: 'Còn lại',
      meta: {
        headerClassName: 'w-28 text-right font-semibold text-foreground',
        cellClassName: 'py-3 text-right tabular-nums',
      },
      cell: ({ getValue }) => {
        const remaining = getValue();

        return (
          <span
            className={cn(
              'font-medium tabular-nums',
              remaining > 0
                ? 'font-medium text-amber-600 dark:text-amber-400'
                : 'text-muted-foreground',
            )}
          >
            {remaining > 0 ? decimalFormatter.format(remaining) : '—'}
          </span>
        );
      },
    }),
    col.display({
      id: 'status',
      header: 'Trạng thái',
      meta: {
        headerClassName: 'w-36 text-center font-semibold text-foreground',
        cellClassName: 'py-3 text-center',
      },
      cell: ({ row }) => {
        const issued = row.original.issuedQuantity;
        const required = row.original.requiredQty;

        if (issued >= required && required > 0) {
          return (
            <Badge
              variant="outline"
              className="gap-1.5 border-transparent bg-success/10 whitespace-nowrap text-success"
            >
              <span className="size-1.5 rounded-full bg-success" />
              Đã lãnh đủ
            </Badge>
          );
        }

        if (issued > 0) {
          return (
            <Badge
              variant="outline"
              className="gap-1.5 border-transparent bg-warning/10 whitespace-nowrap text-warning"
            >
              <span className="size-1.5 rounded-full bg-warning" />
              Lãnh một phần
            </Badge>
          );
        }

        return (
          <Badge
            variant="outline"
            className="gap-1.5 border-transparent bg-muted whitespace-nowrap text-muted-foreground"
          >
            <span className="size-1.5 rounded-full bg-muted-foreground/50" />
            Chưa lãnh
          </Badge>
        );
      },
    }),
    col.display({
      id: 'actions',
      header: 'Thao tác',
      meta: {
        headerClassName: 'w-24 text-center font-semibold text-foreground',
        cellClassName: 'py-3',
      },
      cell: ({ row }) =>
        isEditable ? (
          <RowActions>
            <DeleteProductionJobIssueDialog
              productionJobId={productionJobId}
              issue={row.original}
              trigger={
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label="Xoá vật tư"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              }
            />
          </RowActions>
        ) : (
          <RowActions>
            <DisabledAction label="Xoá vật tư" hint="Job đã xác nhận kế hoạch">
              <Trash2 className="size-3.5" />
            </DisabledAction>
          </RowActions>
        ),
    }),
  ]);
}
