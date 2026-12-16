import { z } from 'zod';

import { PartnerStatus } from '@/lib/types/business-partner.type';

// Mirrors the backend's GetBusinessPartnersReqDto (page, limit, q inherited from
// PageOptionsDto; status/partnerGroupId are client-specific filters). The backend
// sorts newest-first and ignores the `order` param, so it isn't sent here.
export const businessPartnersSearchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  limit: z
    .union([z.literal(6), z.literal(10), z.literal(20), z.literal(50)])
    .catch(10),
  q: z.string().trim().min(1).optional().catch(undefined),
  status: z.enum(PartnerStatus).optional().catch(undefined),
  partnerGroupId: z.string().trim().min(1).optional().catch(undefined),
});

export type BusinessPartnersSearchSchema = z.infer<
  typeof businessPartnersSearchSchema
>;
