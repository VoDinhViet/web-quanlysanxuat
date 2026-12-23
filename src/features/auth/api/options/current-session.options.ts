import { queryOptions } from '@tanstack/react-query';

import { getCurrentSession } from '@/features/auth/api/server-functions/get-current-session.api';

export const currentSessionQueryOptions = queryOptions({
  queryKey: ['auth', 'current-session'],
  queryFn: () => getCurrentSession(),
});
