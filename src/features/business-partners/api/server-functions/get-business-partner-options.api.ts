import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

import { http, logHttpError } from '@/lib/http';
import type { BusinessPartnerRef } from '@/lib/types/business-partner.type';
import { optional } from '@/lib/zod-transforms';

const getBusinessPartnerOptionsSchema = z.object({
  q: optional(z.string().trim()),
});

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
