import { queryOptions } from '@tanstack/react-query';

import { getAskConfig } from '@/features/ask/api/server-functions/get-ask-config.api';

export const askConfigQueryOptions = () =>
  queryOptions({
    queryKey: ['ask', 'config'],
    queryFn: () => getAskConfig(),
    staleTime: 10 * 60 * 1000,
  });
