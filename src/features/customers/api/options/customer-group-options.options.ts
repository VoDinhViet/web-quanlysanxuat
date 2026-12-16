import { queryOptions } from '@tanstack/react-query';

import { getCustomerGroups } from '@/features/customers/api/server-functions/get-customer-groups.api';

export const customerGroupOptionsQueryOptions = () =>
  queryOptions({
    queryKey: ['customers', 'group-options'],
    queryFn: () => getCustomerGroups(),
    staleTime: 5 * 60_000,
  });
