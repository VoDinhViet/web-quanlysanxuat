import { queryOptions } from '@tanstack/react-query';

import { getBusinessPartnerOptions } from '@/features/business-partners/api/server-functions/get-business-partner-options.api';

// Purpose-built dropdown endpoint (GET /api/business-partners/options) — shared across
// supplies/products/orders via this feature's `api` barrel, see
// use-get-business-partner-options.ts for the debounced combobox hook built on top.
export const businessPartnerOptionsQueryOptions = (q: string) =>
  queryOptions({
    queryKey: ['business-partners', 'options', q],
    queryFn: () => getBusinessPartnerOptions({ data: { q } }),
    staleTime: 5 * 60_000,
  });
