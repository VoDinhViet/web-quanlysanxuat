import { queryOptions } from '@tanstack/react-query';

import { getCustomerOptions } from '@/features/customers/api/server-functions/get-customer-options.api';

// Purpose-built dropdown endpoint (GET /api/customers/options) — shared across
// supplies/products/orders via this feature's `api` barrel, see
// use-get-customer-options.ts for the debounced combobox hook built on top.
export const customerOptionsQueryOptions = (q: string) =>
  queryOptions({
    queryKey: ['customers', 'options', q],
    queryFn: () => getCustomerOptions({ data: { q } }),
    staleTime: 5 * 60_000,
  });
