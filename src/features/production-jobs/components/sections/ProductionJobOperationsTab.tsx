import { useQuery } from '@tanstack/react-query';
import { Route } from 'lucide-react';
import { useMemo } from 'react';

import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import { outsourceableOperationsQueryOptions } from '@/features/outsourcing-orders/api';
import { productionJobOperationsQueryOptions } from '@/features/production-jobs/api/options';
import { ProductionJobOperationsLegend } from '@/features/production-jobs/components/composites/ProductionJobOperationsLegend';
import { ProductionJobOperationsTable } from '@/features/production-jobs/components/composites/ProductionJobOperationsTable';
import { ProductionJobPlanNotice } from '@/features/production-jobs/components/primitives/ProductionJobPlanNotice';
import { useHasPermission } from '@/hooks/use-permissions';
import { NcrProductionAction } from '@/lib/types/ncr.type';
import type { OutsourceableOperation } from '@/lib/types/outsourcing-order.type';
import { ProductionJobStatus } from '@/lib/types/production-job.type';

const operationsRowEstimate = 5;

const outsourceableOperationsLimit = 200;

type ProductionJobOperationsTabProps = {
  productionJobId: string;
  status: ProductionJobStatus;
  ncrAction: NcrProductionAction | null;
};

export function ProductionJobOperationsTab({
  productionJobId,
  status,
  ncrAction,
}: ProductionJobOperationsTabProps) {
  const isPending = status === ProductionJobStatus.PENDING;
  const canRequestSupplies =
    !isPending && ncrAction !== NcrProductionAction.REWORK;
  const operationsQuery = useQuery(
    productionJobOperationsQueryOptions(productionJobId),
  );
  const isInProgress = status === ProductionJobStatus.IN_PROGRESS;
  const groups = operationsQuery.data ?? [];

  const canReadOutsourcing = useHasPermission('outsourcing:read');
  const outsourceableQuery = useQuery({
    ...outsourceableOperationsQueryOptions({
      productionJobId,
      limit: outsourceableOperationsLimit,
    }),
    enabled:
      canReadOutsourcing &&
      (isInProgress || status === ProductionJobStatus.WAITING_QC),
  });
  const outsourceableByOperationId = useMemo(
    () =>
      new Map<string, OutsourceableOperation>(
        (outsourceableQuery.data?.data ?? []).map((row) => [
          row.productionJobOperationId,
          row,
        ]),
      ),
    [outsourceableQuery.data],
  );

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 px-4 py-4 sm:px-5">
        <div className="flex items-center gap-2">
          <Route className="size-3.5 text-muted-foreground" />
          <h2 className="text-xs font-medium tracking-wide text-foreground">
            Công đoạn sản xuất
          </h2>
        </div>
      </div>

      {isPending && <ProductionJobPlanNotice />}

      {operationsQuery.isPending ? (
        <TableQueryLoading rows={operationsRowEstimate} />
      ) : operationsQuery.isError ? (
        <TableQueryError
          error={operationsQuery.error.message}
          onRetry={() => void operationsQuery.refetch()}
        />
      ) : (
        <ProductionJobOperationsTable
          groups={groups}
          jobStatus={status}
          ncrAction={ncrAction}
          canRequestSupplies={canRequestSupplies}
          outsourceableByOperationId={outsourceableByOperationId}
          isOutsourceableLoading={outsourceableQuery.isLoading}
        />
      )}

      {!isPending && (
        <div className="px-4 pb-4 sm:px-5">
          <ProductionJobOperationsLegend />
        </div>
      )}
    </div>
  );
}
