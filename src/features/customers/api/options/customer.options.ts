import { queryOptions } from '@tanstack/react-query';

import { getCustomer } from '@/features/customers/api/server-functions/get-customer.api';

export const customerQueryOptions = (customerId: string) =>
  queryOptions({
    queryKey: ['customers', 'detail', customerId],
    queryFn: () => getCustomer({ data: { customerId } }),
  });
