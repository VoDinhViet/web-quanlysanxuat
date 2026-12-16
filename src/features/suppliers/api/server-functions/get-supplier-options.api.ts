import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

import { http, logHttpError } from '@/lib/http';
import type { SupplierRef } from '@/lib/types/supplier.type';
import { optional } from '@/lib/zod-transforms';

const getSupplierOptionsSchema = z.object({
  q: optional(z.string().trim()),
});

// Purpose-built dropdown endpoint (GET /api/suppliers/options), distinct from
// getSuppliers: the backend caps it at 100 suppliers sorted by name and returns
// a bare `{id, code, name}` array, with no pagination envelope.
//
// A failed fetch degrades to an empty option list instead of taking down the
// page: this dropdown is non-core, and a supplies-only role may lack
// `suppliers:read`. Route loaders read it through `query()`, which doesn't
// catch, so the fallback has to live here.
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
