import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { http, logHttpError } from '@/lib/http';
import { ItemStatus } from '@/lib/types/item.type';
import type { PaginatedResponse } from '@/lib/types/pagination.type';
import type { Supply } from '@/lib/types/supply.type';
import { optional } from '@/lib/zod-transforms';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

// Broader than any single caller's own search schema — see get-business-partners.api.ts for why
// (route-facing `suppliesSearchSchema` stays local to the supplies route, this one just needs
// to be wire-valid for the backend). `type` isn't part of this schema — this feature only ever
// reads SUPPLY, so the handler below fixes it, mirroring get-items.api.ts's own `type` handling.
const getSuppliesSchema = z.object({
  page: z.number().int().min(1).optional(),
  limit: z.number().int().min(1).optional(),
  q: optional(z.string().trim()),
  partnerId: z.string().trim().min(1).optional(),
  itemCategoryId: z.string().trim().min(1).optional(),
  status: z.enum(ItemStatus).optional(),
  withOnHand: z.boolean().optional(),
  order: z.enum(['ASC', 'DESC']).optional(),
});

export const getSupplies = createServerFn({ method: 'GET' })
  .validator(getSuppliesSchema)
  .handler(async ({ data }): Promise<PaginatedResponse<Supply>> => {
    try {
      const response = await http.get<PaginatedResponse<Supply>>('/api/items', {
        params: { ...data, type: 'SUPPLY' },
      });

      return response.data;
    } catch (error) {
      logHttpError(error, 'getSupplies');

      throw new Error(GENERIC_ERROR_MESSAGE);
    }
  });
