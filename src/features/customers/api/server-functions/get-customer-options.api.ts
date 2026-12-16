import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

import { http, logHttpError } from '@/lib/http';
import type { CustomerRef } from '@/lib/types/customer.type';
import { optional } from '@/lib/zod-transforms';

const getCustomerOptionsSchema = z.object({
  q: optional(z.string().trim()),
});

// Purpose-built dropdown endpoint (GET /api/customers/options), distinct from
// getCustomers (GET /api/customers): the backend caps this at its own
// OPTIONS_LIMIT and always returns the whole (capped) catalogue as a bare
// array — no `limit`/`page` param to send, no PaginatedResponse envelope to
// unwrap. Returns only `{id, code, name}`, not the full Customer shape.
//
// Like the other option lists behind a filter control, a failed fetch
// degrades to an empty option list instead of taking down the whole page —
// this dropdown is non-core and callers may lack `customers:read` (same
// precedent as get-operation-options.api.ts).
export const getCustomerOptions = createServerFn({ method: 'GET' })
  .validator(getCustomerOptionsSchema)
  .handler(async ({ data }): Promise<CustomerRef[]> => {
    try {
      const response = await http.get<CustomerRef[]>('/api/customers/options', {
        params: { q: data.q },
      });

      return response.data;
    } catch (error) {
      logHttpError(error, 'getCustomerOptions');

      return [];
    }
  });
