import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useEffect } from 'react';

import { Surface } from '@/components/shared/layouts/Surface';
import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import {
  productionExecutionOperationsQueryOptions,
  productionJobsByOperationQueryOptions,
} from '@/features/production-execution/api/options';
import { ProductionExecutionLegend } from '@/features/production-execution/components/primitives/ProductionExecutionLegend';
import { ProductionExecutionJobsTable } from '@/features/production-execution/components/sections/ProductionExecutionJobsTable';
import { ProductionExecutionJobsTableFilter } from '@/features/production-execution/components/sections/ProductionExecutionJobsTableFilter';
import { ProductionExecutionOperationPicker } from '@/features/production-execution/components/sections/ProductionExecutionOperationPicker';
import { ALL_OPERATIONS } from '@/features/production-execution/schemas/production-execution-search.schema';

export function ProductionExecutionPage() {
  const search = useSearch({
    from: '/(authed)/manage_/production-execution/',
  });
  const navigate = useNavigate({ from: '/manage/production-execution/' });
  const {
    operationId,
    limit,
    q,
    partnerId,
    dueDateFrom,
    dueDateTo,
    operationSort,
  } = search;

  const operationsQuery = useQuery(
    productionExecutionOperationsQueryOptions({
      q,
      partnerId,
      dueDateFrom,
      dueDateTo,
      operationSort,
    }),
  );

  useEffect(() => {
    if (operationsQuery.data === undefined) return;
    const isListed =
      operationId === ALL_OPERATIONS ||
      operationsQuery.data.some(
        (operation) => operation.operationId === operationId,
      );
    if (isListed) return;

    const firstOperation = operationsQuery.data.at(0);
    if (firstOperation === undefined) return;

    const isFirstVisit = operationId === undefined;
    const busiestOperation = isFirstVisit
      ? operationsQuery.data.find((operation) => operation.isBusiest)
      : undefined;
    const selectedOperation = busiestOperation ?? firstOperation;

    void navigate({
      search: (prev) => ({
        ...prev,
        operationId: selectedOperation.operationId,
        ready: busiestOperation ? true : prev.ready,
        page: 1,
      }),
      replace: true,
    });
  }, [operationsQuery.data, operationId, navigate]);

  const jobsQuery = useQuery({
    ...productionJobsByOperationQueryOptions(search),
    enabled: Boolean(operationId),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex w-full flex-col gap-4 p-4 sm:p-5 lg:p-6">
      <ProductionExecutionOperationPicker />

      <Surface contentClassName="min-h-[calc(100svh-22rem)]">
        <ProductionExecutionJobsTableFilter />

        {!operationId ? (
          <div className="flex flex-1 items-center justify-center p-10 text-center text-sm text-muted-foreground">
            Chọn một công đoạn để xem danh sách công việc.
          </div>
        ) : jobsQuery.isPending ? (
          <TableQueryLoading rows={limit} />
        ) : jobsQuery.isError ? (
          <TableQueryError
            error={jobsQuery.error.message}
            onRetry={() => void jobsQuery.refetch()}
          />
        ) : (
          <ProductionExecutionJobsTable
            rows={jobsQuery.data.data}
            pagination={jobsQuery.data.pagination}
            isPending={jobsQuery.isFetching}
            showOperation={operationId === ALL_OPERATIONS}
          />
        )}
      </Surface>

      <ProductionExecutionLegend />
    </div>
  );
}
