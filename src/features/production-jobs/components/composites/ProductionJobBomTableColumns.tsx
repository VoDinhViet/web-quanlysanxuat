import { Gallery } from '@solar-icons/react';
import { createColumnHelper } from '@tanstack/react-table';
import { Trash2 } from 'lucide-react';

import { ZoomableImage } from '@/components/shared/composites/ZoomableImage';
import { PartnerSuppliedBadge } from '@/components/shared/primitives/PartnerSuppliedBadge';
import { RowActions } from '@/components/shared/primitives/RowActions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DeleteProductionJobIssueDialog } from '@/features/production-jobs/components/composites/DeleteProductionJobIssueDialog';
import { ProductionJobIssueQuantityCell } from '@/features/production-jobs/components/composites/ProductionJobIssueQuantityCell';
import { ProductionJobSuppliedByCell } from '@/features/production-jobs/components/composites/ProductionJobSuppliedByCell';
import { decimalFormatter } from '@/lib/currency';
import type { appTableFeatures } from '@/lib/table-features';
import type { ProductionJobIssue } from '@/lib/types/production-job.type';
import { cn } from '@/lib/utils';

const col = createColumnHelper<typeof appTableFeatures, ProductionJobIssue>();

type BuildProductionJobBomColumnsOptions = {
  productionJobId: string;
  // Job PENDING: quantity and source are edited inline and lines can be deleted; otherwise the
  // columns are read-only and the actions column is gone.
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
        headerClassName: 'w-12 text-center font-semibold text-foreground',
        cellClassName: 'py-3 text-center font-mono text-muted-foreground',
      },
      cell: ({ row }) => row.index + 1,
    }),
    col.display({
      id: 'item',
      header: 'Vật tư',
      meta: {
        headerClassName: 'min-w-48 font-semibold text-foreground',
        cellClassName: 'py-3',
      },
      cell: ({ row }) => {
        const { image, item } = row.original;

        return (
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border/60 bg-muted/40">
              {image ? (
                <ZoomableImage image={image} alt={item.name} />
              ) : (
                <Gallery className="size-4 text-muted-foreground/50" />
              )}
            </div>
            <div className="min-w-0">
              <p className="line-clamp-2 max-w-36 whitespace-normal font-medium text-foreground">
                {item.name}
              </p>
              <p className="truncate font-mono text-xs text-muted-foreground">
                {item.code}
              </p>
            </div>
          </div>
        );
      },
    }),
    col.accessor('usages', {
      header: 'Dùng ở',
      meta: {
        headerClassName: 'min-w-36 font-semibold text-foreground',
        cellClassName: 'py-3',
      },
      cell: ({ getValue }) => {
        const usages = getValue();

        if (usages.length === 0) {
          return <span className="text-muted-foreground">—</span>;
        }

        // Quantities matter only when the supply is split over several places. Each usage keeps
        // the same height as its select in the "Nguồn" column so the two lists line up.
        return (
          <ul className="space-y-2 text-xs">
            {usages.map((usage) => (
              <li key={usage.id} className="min-h-8">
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
                </div>
                {usage.operationName ? (
                  <div className="text-muted-foreground">
                    {usage.operationName}
                  </div>
                ) : null}
                {!isEditable && usage.suppliedBy === 'PARTNER' ? (
                  <PartnerSuppliedBadge />
                ) : null}
              </li>
            ))}
          </ul>
        );
      },
    }),
    // While the job is PENDING the source of each usage can be switched.
    ...(isEditable
      ? [
          col.accessor('usages', {
            id: 'suppliedBy',
            header: 'Nguồn',
            meta: {
              headerClassName: 'w-36 font-semibold text-foreground',
              cellClassName: 'py-3',
            },
            cell: ({ getValue }) => (
              <ul className="space-y-2">
                {getValue().map((usage) => (
                  <li key={usage.id} className="flex min-h-8 items-center">
                    <ProductionJobSuppliedByCell
                      productionJobId={productionJobId}
                      nodeId={usage.id}
                      suppliedBy={usage.suppliedBy}
                    />
                  </li>
                ))}
              </ul>
            ),
          }),
        ]
      : []),
    col.accessor('requiredQty', {
      header: 'SL cần',
      meta: {
        headerClassName: 'w-36 text-right font-semibold text-foreground',
        cellClassName: 'py-3 text-right',
      },
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-1.5">
          <ProductionJobIssueQuantityCell
            productionJobId={productionJobId}
            issue={row.original}
            isEditable={isEditable}
          />
          <span className="w-8 truncate text-left text-xs text-muted-foreground">
            {row.original.unit.name}
          </span>
        </div>
      ),
    }),
    col.accessor('onHand', {
      header: 'Tồn kho',
      meta: {
        headerClassName: 'w-24 text-right font-semibold text-foreground',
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
        headerClassName: 'w-24 text-right font-semibold text-foreground',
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
    // A PENDING job has issued nothing yet, so the issue-tracking columns would only be empty.
    ...(isEditable
      ? []
      : [
          col.accessor('issuedQuantity', {
            header: 'Đã lãnh',
            meta: {
              headerClassName: 'w-24 text-right font-semibold text-foreground',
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
              headerClassName: 'w-24 text-right font-semibold text-foreground',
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
              headerClassName: 'w-32 text-center font-semibold text-foreground',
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
        ]),
    ...(isEditable
      ? [
          col.display({
            id: 'actions',
            header: () => <span className="sr-only">Thao tác</span>,
            meta: {
              headerClassName: 'w-12 text-center',
              cellClassName: 'py-3',
            },
            cell: ({ row }) => (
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
            ),
          }),
        ]
      : []),
  ]);
}
