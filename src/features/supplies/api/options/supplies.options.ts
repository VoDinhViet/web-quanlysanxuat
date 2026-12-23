import { queryOptions } from '@tanstack/react-query';

import { getSupplies } from '@/features/supplies/api/server-functions/get-supplies.api';
import type { SuppliesSearchSchema } from '@/features/supplies/schemas/supplies-search.schema';

type SuppliesQuery = Omit<SuppliesSearchSchema, 'limit'> & {
  limit: number;
  withOnHand?: boolean;
};

export const suppliesQueryOptions = (search: SuppliesQuery) =>
  queryOptions({
    queryKey: ['supplies', 'list', search],
    queryFn: () => getSupplies({ data: search }),
  });
