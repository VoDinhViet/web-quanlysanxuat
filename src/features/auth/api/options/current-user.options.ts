import { queryOptions } from '@tanstack/react-query';

import { getCurrentProfile } from '@/features/auth/api/server-functions/get-current-profile.api';

export const currentUserQueryOptions = queryOptions({
  queryKey: ['auth', 'current-user'],
  queryFn: () => getCurrentProfile(),
});
