import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import type { UnfulfilledOrderItem } from '@/lib/types/outbound-order.type';
import type { PaginatedResponse } from '@/lib/types/pagination.type';

export function useUnfulfilledOrderItemLookup() {
  const queryClient = useQueryClient();

  return useCallback(
    (orderItemId: string): UnfulfilledOrderItem | undefined => {
      const cachedQueries = queryClient.getQueriesData<
        PaginatedResponse<UnfulfilledOrderItem>
      >({ queryKey: ['outbound-orders', 'unfulfilled-order-items'] });

      for (const [, page] of cachedQueries) {
        const found = page?.data.find((row) => row.orderItemId === orderItemId);
        if (found) return found;
      }

      return undefined;
    },
    [queryClient],
  );
}
