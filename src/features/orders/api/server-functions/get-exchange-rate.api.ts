import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';

import { logHttpError } from '@/lib/http';
import { Currency } from '@/lib/types/order.type';

const EXCHANGE_RATE_API_URL = 'https://open.er-api.com/v6/latest';

const getExchangeRateSchema = z.object({
  currency: z.enum(Currency),
});

export const getExchangeRate = createServerFn({ method: 'GET' })
  .validator(getExchangeRateSchema)
  .handler(async ({ data }): Promise<number | null> => {
    try {
      const response = await axios.get<{
        rates: Record<string, number | undefined>;
      }>(`${EXCHANGE_RATE_API_URL}/${data.currency}`);
      return response.data.rates.VND ?? null;
    } catch (error) {
      logHttpError(error, 'getExchangeRate');
      return null;
    }
  });
