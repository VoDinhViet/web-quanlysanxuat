import { z } from 'zod';

import { emptyToUndefined } from '@/lib/zod-transforms';

export const inventoryReceiptItemFormFields = {
  itemId: z.string().trim().min(1, 'Vui lòng chọn vật tư'),
  itemLabel: z.string(),
  itemUnit: z.string(),
  purchaseOrderItemId: z.string().trim().transform(emptyToUndefined),
  quantity: z
    .number('Số lượng phải lớn hơn 0')
    .positive('Số lượng phải lớn hơn 0')
    .optional()
    .pipe(z.number('Số lượng phải lớn hơn 0')),
  unitPrice: z
    .number('Đơn giá không được âm')
    .min(0, 'Đơn giá không được âm')
    .optional(),
  quotationQuantity: z
    .number('Số lượng báo giá phải lớn hơn 0')
    .positive('Số lượng báo giá phải lớn hơn 0')
    .optional(),
  note: z
    .string()
    .trim()
    .max(500, 'Ghi chú tối đa 500 ký tự')
    .transform(emptyToUndefined),
};

export const inventoryReceiptItemFormSchema = z
  .object(inventoryReceiptItemFormFields)
  .transform(({ itemLabel, itemUnit, ...item }) => item);

export type InventoryReceiptItemFormValue = z.input<
  typeof inventoryReceiptItemFormSchema
>;

export const inventoryReceiptItemDefaultValue: InventoryReceiptItemFormValue = {
  itemId: '',
  itemLabel: '',
  itemUnit: '',
  purchaseOrderItemId: '',
  quantity: 1,
  unitPrice: undefined,
  quotationQuantity: undefined,
  note: '',
};
