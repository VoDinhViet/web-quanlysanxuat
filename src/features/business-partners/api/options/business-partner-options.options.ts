import { queryOptions } from '@tanstack/react-query';

import { getBusinessPartnerOptions } from '@/features/business-partners/api/server-functions/get-business-partner-options.api';

export const businessPartnerOptionsQueryOptions = (q: string) =>
  queryOptions({
    queryKey: ['business-partners', 'options', q],
    queryFn: () => getBusinessPartnerOptions({ data: { q } }),
    staleTime: 5 * 60_000,
  });
