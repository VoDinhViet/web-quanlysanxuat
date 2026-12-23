import { queryOptions } from '@tanstack/react-query';

import { getExchangeRate } from '@/features/orders/api/server-functions/get-exchange-rate.api';
import type { Currency } from '@/lib/types/order.type';

export const exchangeRateQueryOptions = (currency: Currency) =>
  queryOptions({
    queryKey: ['orders', 'exchange-rate', currency],
    queryFn: () => getExchangeRate({ data: { currency } }),
    staleTime: 60 * 60_000,
  });
