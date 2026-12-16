import { queryOptions } from '@tanstack/react-query';

import { getSupplierOptions } from '@/features/suppliers/api/server-functions/get-supplier-options.api';

// Purpose-built dropdown endpoint (GET /api/suppliers/options): the first 100
// suppliers by name, narrowed by `q` on the backend. `q` defaults to "" so plain
// <Select> callers and route loaders share one cache entry. `getSupplierOptions`
// degrades to `[]` itself, so loaders reading this through `query()` never crash
// a page for a role that lacks `suppliers:read`.
export const supplierOptionsQueryOptions = (q = '') =>
  queryOptions({
    queryKey: ['suppliers', 'options', q],
    queryFn: () => getSupplierOptions({ data: { q } }),
    staleTime: 5 * 60_000,
  });
