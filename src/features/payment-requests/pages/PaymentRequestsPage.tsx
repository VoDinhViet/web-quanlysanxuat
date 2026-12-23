import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';

import { Surface } from '@/components/shared/layouts/Surface';
import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import { paymentRequestsQueryOptions } from '@/features/payment-requests/api/options';
import { PaymentRequestsTable } from '@/features/payment-requests/components/sections/PaymentRequestsTable';
import { PaymentRequestsTableFilter } from '@/features/payment-requests/components/sections/PaymentRequestsTableFilter';

export function PaymentRequestsPage() {
  const search = useSearch({ from: '/(authed)/manage_/payment-requests/' });

  const paymentRequestsQuery = useQuery({
    ...paymentRequestsQueryOptions(search),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex w-full flex-col gap-4 p-4 sm:p-5 lg:p-6">
      <Surface contentClassName="min-h-[calc(100svh-13rem)]">
        <PaymentRequestsTableFilter
          totalRecords={paymentRequestsQuery.data?.pagination.totalRecords ?? 0}
        />

        {paymentRequestsQuery.isPending ? (
          <TableQueryLoading rows={search.limit} />
        ) : paymentRequestsQuery.isError ? (
          <TableQueryError
            error={paymentRequestsQuery.error.message}
            onRetry={() => void paymentRequestsQuery.refetch()}
          />
        ) : (
          <PaymentRequestsTable
            rows={paymentRequestsQuery.data.data}
            pagination={paymentRequestsQuery.data.pagination}
            isPending={paymentRequestsQuery.isFetching}
          />
        )}
      </Surface>
    </div>
  );
}
