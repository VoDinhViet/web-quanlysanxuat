import { queryOptions } from '@tanstack/react-query';

import { getUserOptions } from '@/features/users/api/server-functions/get-user-options.api';

export const userOptionsQueryOptions = (q: string) =>
  queryOptions({
    queryKey: ['users', 'options', q],
    queryFn: () => getUserOptions({ data: { q } }),
    staleTime: 5 * 60_000,
  });
