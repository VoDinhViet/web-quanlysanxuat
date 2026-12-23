import { queryOptions } from '@tanstack/react-query';

import { getCurrentPermissions } from '@/features/auth/api/server-functions/get-current-permissions.api';

export const currentPermissionsQueryOptions = queryOptions({
  queryKey: ['auth', 'permissions'],
  queryFn: () => getCurrentPermissions(),
});
