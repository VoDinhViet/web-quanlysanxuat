import { z } from 'zod';

import type { FileResource } from '@/lib/types/file.type';
import { emptyToUndefined } from '@/lib/zod-transforms';

export const purchaseRequestItemFormFields = {
  itemId: z.string().trim().min(1, 'Vui lòng chọn vật tư'),
  itemCode: z.string(),
  itemName: z.string(),
  itemUnit: z.string(),
  itemImage: z.custom<FileResource>().nullable().optional(),
  minStock: z.number(),
  quantity: z
    .number('Số lượng phải lớn hơn 0')
    .positive('Số lượng phải lớn hơn 0')
    .optional()
    .pipe(z.number('Số lượng phải lớn hơn 0')),
  note: z
    .string()
    .trim()
    .max(500, 'Ghi chú tối đa 500 ký tự')
    .transform(emptyToUndefined)
    .optional(),
};

export const purchaseRequestItemFormSchema = z
  .object(purchaseRequestItemFormFields)
  .transform(
    ({ itemCode, itemName, itemUnit, itemImage, minStock, ...item }) => item,
  );

export type PurchaseRequestItemFormValue = z.input<
  typeof purchaseRequestItemFormSchema
>;
