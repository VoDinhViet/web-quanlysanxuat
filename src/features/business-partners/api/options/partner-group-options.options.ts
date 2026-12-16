import { queryOptions } from '@tanstack/react-query';

import { getPartnerGroups } from '@/features/business-partners/api/server-functions/get-partner-groups.api';

export const partnerGroupOptionsQueryOptions = () =>
  queryOptions({
    queryKey: ['business-partners', 'group-options'],
    queryFn: () => getPartnerGroups(),
    staleTime: 5 * 60_000,
  });
