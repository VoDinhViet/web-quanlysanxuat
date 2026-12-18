import { z } from 'zod';
import { SuppliedByParty } from '@/lib/types/bom-line.type';

import { emptyToUndefined } from '@/lib/zod-transforms';

// Mirrors the backend's CreateBomLineReq. The line's kind comes from the picked item, so there is
// no `type`; an empty operation or note is omitted (unassigned / no note). Integer quantities for
// a product line are enforced by the backend (E055).
export const createBomLineSchema = z.object({
  itemId: z.string().min(1, 'Vui lòng chọn sản phẩm hoặc vật tư'),
  quantity: z
    .number('Số lượng phải lớn hơn 0')
    .positive('Số lượng phải lớn hơn 0')
    .optional()
    .pipe(z.number('Số lượng phải lớn hơn 0')),
  productOperationId: z.string().transform(emptyToUndefined),
  // Supply lines only; the backend defaults to COMPANY and ignores it on a product line.
  suppliedBy: z.enum(SuppliedByParty).optional(),
  note: z
    .string()
    .trim()
    .max(1000, 'Ghi chú tối đa 1000 ký tự')
    .transform(emptyToUndefined),
});

export type CreateBomLineSchema = z.input<typeof createBomLineSchema>;
