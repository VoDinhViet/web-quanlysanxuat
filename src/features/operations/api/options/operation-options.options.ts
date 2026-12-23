import { queryOptions } from '@tanstack/react-query';

import { getOperationOptions } from '@/features/operations/api/server-functions/get-operation-options.api';
import type { OperationType } from '@/lib/types/operation.type';

export const operationOptionsQueryOptions = (q: string, type?: OperationType) =>
  queryOptions({
    queryKey: ['operations', 'options', q, type],
    queryFn: () => getOperationOptions({ data: { q, type } }),
    staleTime: 5 * 60_000,
  });
