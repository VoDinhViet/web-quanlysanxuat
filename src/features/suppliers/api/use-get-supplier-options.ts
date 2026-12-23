import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useDebounceValue } from 'usehooks-ts';

import { supplierOptionsQueryOptions } from '@/features/suppliers/api/options';

export function useGetSupplierOptions() {
  const [q, setQ] = useDebounceValue('', 300);

  const { data, isFetching } = useQuery({
    ...supplierOptionsQueryOptions(q),
    placeholderData: keepPreviousData,
    select: (suppliers) => ({
      suppliers,
      options: suppliers.map((supplier) => ({
        value: supplier.id,
        label: supplier.name,
      })),
    }),
  });

  return {
    suppliers: data?.suppliers ?? [],
    options: data?.options ?? [],
    isFetching,
    onSearchChange: setQ,
  };
}
