import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';

import { Surface } from '@/components/shared/layouts/Surface';
import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import { businessPartnersQueryOptions } from '@/features/business-partners/api/options';
import { BusinessPartnersTable } from '@/features/business-partners/components/sections/BusinessPartnersTable';
import { BusinessPartnersTableFilter } from '@/features/business-partners/components/sections/BusinessPartnersTableFilter';

export function BusinessPartnersPage() {
  // useSearch keys off the file-based route id. The loader prefetched this
  // query; it's a plain useQuery (not useSuspenseQuery) so filter/pagination
  // changes only update the table, not the whole route. The filter reads/
  // writes this same route search itself (its own useSearch/useNavigate)
  // rather than through props.
  const search = useSearch({ from: '/(authed)/manage_/business-partners/' });

  const businessPartnersQuery = useQuery({
    ...businessPartnersQueryOptions(search),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex w-full flex-col gap-4 p-4 sm:p-5 lg:p-6">
      <Surface contentClassName="min-h-[calc(100svh-13rem)]">
        <BusinessPartnersTableFilter />

        {businessPartnersQuery.isPending ? (
          <TableQueryLoading rows={search.limit} />
        ) : businessPartnersQuery.isError ? (
          <TableQueryError
            error={businessPartnersQuery.error.message}
            onRetry={() => void businessPartnersQuery.refetch()}
          />
        ) : (
          <BusinessPartnersTable
            businessPartners={businessPartnersQuery.data.data}
            pagination={businessPartnersQuery.data.pagination}
            isPending={businessPartnersQuery.isFetching}
          />
        )}
      </Surface>
    </div>
  );
}
