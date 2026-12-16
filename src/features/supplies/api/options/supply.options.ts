import { queryOptions } from '@tanstack/react-query';

import { getSupply } from '@/features/supplies/api/server-functions/get-supply.api';

export const supplyQueryOptions = (supplyId: string) =>
  queryOptions({
    queryKey: ['supplies', 'detail', supplyId],
    queryFn: () => getSupply({ data: { supplyId } }),
  });
