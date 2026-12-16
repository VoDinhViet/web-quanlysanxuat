import { queryOptions } from '@tanstack/react-query';

import { getCustomers } from '@/features/customers/api/server-functions/get-customers.api';
import type { CustomersSearchSchema } from '@/features/customers/schemas/customers-search.schema';

export const customersQueryOptions = (search: CustomersSearchSchema) =>
  queryOptions({
    queryKey: ['customers', 'list', search],
    queryFn: () => getCustomers({ data: search }),
  });
