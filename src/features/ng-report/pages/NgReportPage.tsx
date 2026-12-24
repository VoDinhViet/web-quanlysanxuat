import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';
import type { ReactNode } from 'react';

import { Surface } from '@/components/shared/layouts/Surface';
import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import { ngSummaryQueryOptions } from '@/features/ng-report/api/options/ng-summary.options';
import { NgReportFilter } from '@/features/ng-report/components/sections/NgReportFilter';
import { NgReportStatCards } from '@/features/ng-report/components/sections/NgReportStatCards';
import { NgReportTable } from '@/features/ng-report/components/sections/NgReportTable';

export function NgReportPage() {
  const search = useSearch({ from: '/(authed)/manage_/ng-report/' });

  const ngSummaryQuery = useQuery({
    ...ngSummaryQueryOptions(search),
    placeholderData: keepPreviousData,
  });

  let totals = ngSummaryQuery.data?.totals;
  if (ngSummaryQuery.isError) {
    totals = undefined;
  }

  let content: ReactNode;
  if (ngSummaryQuery.isPending) {
    content = <TableQueryLoading rows={5} />;
  } else if (ngSummaryQuery.isError) {
    content = (
      <TableQueryError
        error={ngSummaryQuery.error.message}
        onRetry={() => void ngSummaryQuery.refetch()}
      />
    );
  } else {
    content = (
      <NgReportTable
        summary={ngSummaryQuery.data}
        groupBy={search.groupBy}
        isPending={ngSummaryQuery.isFetching}
      />
    );
  }

  return (
    <div className="flex w-full flex-col gap-4 p-4 sm:p-5 lg:p-6">
      <NgReportStatCards
        totals={totals}
        isPending={ngSummaryQuery.isPending}
        isFetching={ngSummaryQuery.isFetching}
      />

      <Surface contentClassName="min-h-[calc(100svh-19rem)]">
        <NgReportFilter />

        {content}
      </Surface>
    </div>
  );
}
