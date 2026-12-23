import { queryOptions } from '@tanstack/react-query';

import { getSupplierOptions } from '@/features/suppliers/api/server-functions/get-supplier-options.api';

export const supplierOptionsQueryOptions = (q = '') =>
  queryOptions({
    queryKey: ['suppliers', 'options', q],
    queryFn: () => getSupplierOptions({ data: { q } }),
    staleTime: 5 * 60_000,
  });
