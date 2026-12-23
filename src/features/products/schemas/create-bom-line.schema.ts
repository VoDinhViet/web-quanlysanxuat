import { z } from 'zod';
import { SuppliedByParty } from '@/lib/types/bom-line.type';

import { emptyToUndefined } from '@/lib/zod-transforms';

export const createBomLineSchema = z.object({
  itemId: z.string().min(1, 'Vui lòng chọn sản phẩm hoặc vật tư'),
  quantity: z
    .number('Số lượng phải lớn hơn 0')
    .positive('Số lượng phải lớn hơn 0')
    .optional()
    .pipe(z.number('Số lượng phải lớn hơn 0')),
  productOperationId: z.uuid('Vui lòng chọn công đoạn'),
  suppliedBy: z.enum(SuppliedByParty).optional(),
  note: z
    .string()
    .trim()
    .max(1000, 'Ghi chú tối đa 1000 ký tự')
    .transform(emptyToUndefined),
});

export type CreateBomLineSchema = z.input<typeof createBomLineSchema>;
