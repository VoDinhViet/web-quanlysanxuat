import { z } from 'zod';
import { SuppliedByParty } from '@/lib/types/bom-line.type';

import { emptyToNull } from '@/lib/zod-transforms';

export const updateBomLineSchema = z.object({
  bomLineId: z.uuid(),
  quantity: z
    .number('Số lượng phải lớn hơn 0')
    .positive('Số lượng phải lớn hơn 0'),
  productOperationId: z.uuid('Vui lòng chọn công đoạn'),
  suppliedBy: z.enum(SuppliedByParty).optional(),
  note: z
    .string()
    .trim()
    .max(1000, 'Ghi chú tối đa 1000 ký tự')
    .transform(emptyToNull),
});

export type UpdateBomLineSchema = z.input<typeof updateBomLineSchema>;
