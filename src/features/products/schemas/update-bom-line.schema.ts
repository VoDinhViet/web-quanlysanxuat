import { z } from 'zod';
import { SuppliedByParty } from '@/lib/types/bom-line.type';

import { emptyToNull } from '@/lib/zod-transforms';

// Mirrors the backend's UpdateBomLineReq: the item is fixed, so a different item means deleting
// the line and adding a new one. The step is required (a legacy unassigned line must pick one);
// an empty note clears it (null).
export const updateBomLineSchema = z.object({
  bomLineId: z.uuid(),
  quantity: z
    .number('Số lượng phải lớn hơn 0')
    .positive('Số lượng phải lớn hơn 0'),
  productOperationId: z.uuid('Vui lòng chọn công đoạn'),
  // Sent for supply lines only.
  suppliedBy: z.enum(SuppliedByParty).optional(),
  note: z
    .string()
    .trim()
    .max(1000, 'Ghi chú tối đa 1000 ký tự')
    .transform(emptyToNull),
});

export type UpdateBomLineSchema = z.input<typeof updateBomLineSchema>;
