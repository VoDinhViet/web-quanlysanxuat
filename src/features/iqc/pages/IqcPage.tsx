import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';

import { Surface } from '@/components/shared/layouts/Surface';
import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import { iqcsQueryOptions } from '@/features/iqc/api/options';
import { IqcStatCards } from '@/features/iqc/components/sections/IqcStatCards';
import { IqcTable } from '@/features/iqc/components/sections/IqcTable';
import { IqcTableFilter } from '@/features/iqc/components/sections/IqcTableFilter';

export function IqcPage() {
  const search = useSearch({ from: '/(authed)/manage_/iqc/' });

  const iqcsQuery = useQuery({
    ...iqcsQueryOptions(search),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex w-full flex-col gap-4 p-4 sm:p-5 lg:p-6">
      <IqcStatCards />

      <Surface contentClassName="min-h-[calc(100svh-19rem)]">
        <IqcTableFilter
          totalRecords={iqcsQuery.data?.pagination.totalRecords ?? 0}
        />

        {iqcsQuery.isPending ? (
          <TableQueryLoading rows={search.limit} />
        ) : iqcsQuery.isError ? (
          <TableQueryError
            error={iqcsQuery.error.message}
            onRetry={() => void iqcsQuery.refetch()}
          />
        ) : (
          <IqcTable
            rows={iqcsQuery.data.data}
            pagination={iqcsQuery.data.pagination}
            isPending={iqcsQuery.isFetching}
          />
        )}
      </Surface>
    </div>
  );
}
