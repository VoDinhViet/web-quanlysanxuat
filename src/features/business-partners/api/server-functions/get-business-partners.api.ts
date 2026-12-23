import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { http, logHttpError } from '@/lib/http';
import type { BusinessPartner } from '@/lib/types/business-partner.type';
import { PartnerStatus } from '@/lib/types/business-partner.type';
import type { PaginatedResponse } from '@/lib/types/pagination.type';
import { optional } from '@/lib/zod-transforms';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

const getBusinessPartnersSchema = z.object({
  page: z.number().int().min(1).optional(),
  limit: z.number().int().min(1).optional(),
  q: optional(z.string().trim()),
  status: z.enum(PartnerStatus).optional(),
  partnerGroupId: z.string().trim().min(1).optional(),
});

export const getBusinessPartners = createServerFn({ method: 'GET' })
  .validator(getBusinessPartnersSchema)
  .handler(async ({ data }): Promise<PaginatedResponse<BusinessPartner>> => {
    try {
      const response = await http.get<PaginatedResponse<BusinessPartner>>(
        '/api/business-partners',
        { params: data },
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getBusinessPartners');

      throw new Error(GENERIC_ERROR_MESSAGE);
    }
  });
