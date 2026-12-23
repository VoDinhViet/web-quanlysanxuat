import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';

type TableQueryBoundaryProps<TData> = {
  query: UseQueryResult<TData, Error>;
  loadingRows: number;
  children: (data: TData) => ReactNode;
};

export function TableQueryBoundary<TData>({
  query,
  loadingRows,
  children,
}: TableQueryBoundaryProps<TData>) {
  if (query.isPending) {
    return <TableQueryLoading rows={loadingRows} />;
  }

  if (query.isError) {
    return (
      <TableQueryError
        error={query.error.message}
        onRetry={() => void query.refetch()}
      />
    );
  }

  return <>{children(query.data)}</>;
}
