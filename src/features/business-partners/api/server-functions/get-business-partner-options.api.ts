import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

import { http, logHttpError } from '@/lib/http';
import type { BusinessPartnerRef } from '@/lib/types/business-partner.type';
import { optional } from '@/lib/zod-transforms';

const getBusinessPartnerOptionsSchema = z.object({
  q: optional(z.string().trim()),
});

// Purpose-built dropdown endpoint (GET /api/business-partners/options), distinct from
// getBusinessPartners (GET /api/business-partners): the backend caps this at its own
// OPTIONS_LIMIT and always returns the whole (capped) catalogue as a bare
// array — no `limit`/`page` param to send, no PaginatedResponse envelope to
// unwrap. Returns only `{id, code, name}`, not the full BusinessPartner shape.
//
// Like the other option lists behind a filter control, a failed fetch
// degrades to an empty option list instead of taking down the whole page —
// this dropdown is non-core and callers may lack `business-partners:read` (same
// precedent as get-operation-options.api.ts).
export const getBusinessPartnerOptions = createServerFn({ method: 'GET' })
  .validator(getBusinessPartnerOptionsSchema)
  .handler(async ({ data }): Promise<BusinessPartnerRef[]> => {
    try {
      const response = await http.get<BusinessPartnerRef[]>(
        '/api/business-partners/options',
        {
          params: { q: data.q },
        },
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getBusinessPartnerOptions');

      return [];
    }
  });
