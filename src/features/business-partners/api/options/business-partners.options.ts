import { queryOptions } from '@tanstack/react-query';

import { getBusinessPartners } from '@/features/business-partners/api/server-functions/get-business-partners.api';
import type { BusinessPartnersSearchSchema } from '@/features/business-partners/schemas/business-partners-search.schema';

export const businessPartnersQueryOptions = (
  search: BusinessPartnersSearchSchema,
) =>
  queryOptions({
    queryKey: ['business-partners', 'list', search],
    queryFn: () => getBusinessPartners({ data: search }),
  });
