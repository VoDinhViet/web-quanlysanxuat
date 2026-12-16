import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import type { BusinessPartner } from '@/lib/types/business-partner.type';
import { PartnerStatus } from '@/lib/types/business-partner.type';
import type { PaginatedResponse } from '@/lib/types/pagination.type';
import { optional } from '@/lib/zod-transforms';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetBusinessPartnersErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

// Broader than the businessPartners feature's route-facing `businessPartnersSearchSchema`
// (page/limit restricted to 10|20|50, `.catch()` defaults for URL parsing,
// which stays local to that route) — this one only needs to stay wire-valid
// for the backend. The cross-domain reference dropdown (supplies/products/
// orders) no longer goes through here — it calls the dedicated
// GET /api/business-partners/options endpoint (get-business-partner-options.api.ts) instead.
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

      throw new Error(resolveGetBusinessPartnersErrorMessage(error));
    }
  });
