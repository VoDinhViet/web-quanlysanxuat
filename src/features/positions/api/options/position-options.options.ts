import { queryOptions } from '@tanstack/react-query';

import { getPositions } from '@/features/positions/api/server-functions/get-positions.api';

export const positionOptionsQueryOptions = (departmentId: string) =>
  queryOptions({
    queryKey: ['positions', 'options', departmentId],
    queryFn: () => getPositions({ data: { departmentId } }),
    staleTime: 5 * 60_000,
  });
