import { queryOptions } from '@tanstack/react-query';

import { getBusinessPartner } from '@/features/business-partners/api/server-functions/get-business-partner.api';

export const businessPartnerQueryOptions = (partnerId: string) =>
  queryOptions({
    queryKey: ['business-partners', 'detail', partnerId],
    queryFn: () => getBusinessPartner({ data: { partnerId } }),
  });
