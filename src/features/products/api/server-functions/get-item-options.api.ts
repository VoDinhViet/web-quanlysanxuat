import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

import { http, logHttpError } from '@/lib/http';
import type { ItemRef } from '@/lib/types/item.type';
import { optional } from '@/lib/zod-transforms';

const getItemOptionsSchema = z.object({
  q: optional(z.string().trim()),
  type: z.enum(['FG', 'SUPPLY']).optional(),
});

export const getItemOptions = createServerFn({ method: 'GET' })
  .validator(getItemOptionsSchema)
  .handler(async ({ data }): Promise<ItemRef[]> => {
    try {
      const response = await http.get<ItemRef[]>('/api/items/options', {
        params: { q: data.q, type: data.type },
      });

      return response.data;
    } catch (error) {
      logHttpError(error, 'getItemOptions');

      return [];
    }
  });
