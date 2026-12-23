import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

import { http, logHttpError } from '@/lib/http';
import type { SupplierRef } from '@/lib/types/supplier.type';
import { optional } from '@/lib/zod-transforms';

const getSupplierOptionsSchema = z.object({
  q: optional(z.string().trim()),
});

export const getSupplierOptions = createServerFn({ method: 'GET' })
  .validator(getSupplierOptionsSchema)
  .handler(async ({ data }): Promise<SupplierRef[]> => {
    try {
      const response = await http.get<SupplierRef[]>('/api/suppliers/options', {
        params: { q: data.q },
      });

      return response.data;
    } catch (error) {
      logHttpError(error, 'getSupplierOptions');

      return [];
    }
  });
