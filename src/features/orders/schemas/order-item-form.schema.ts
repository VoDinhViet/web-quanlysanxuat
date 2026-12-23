import { z } from 'zod';
import { OrderItemStatus } from '@/lib/types/order.type';
import { emptyToUndefined } from '@/lib/zod-transforms';

export const orderItemFormFields = {
  itemId: z.string().trim().min(1, 'Vui lòng chọn sản phẩm'),
  itemLabel: z.string(),
  itemUnit: z.string(),
  itemRevision: z.string().default(''),
  itemImageUrl: z.string().default(''),
  quantity: z
    .number('Số lượng phải lớn hơn 0')
    .positive('Số lượng phải lớn hơn 0')
    .optional()
    .pipe(z.number('Số lượng phải lớn hơn 0')),
  unitPrice: z
    .number('Đơn giá không được âm')
    .min(0, 'Đơn giá không được âm')
    .optional()
    .pipe(z.number('Đơn giá không được âm')),
  discountPercent: z
    .number('Chiết khấu phải trong khoảng 0-100')
    .min(0, 'Chiết khấu phải trong khoảng 0-100')
    .max(100, 'Chiết khấu phải trong khoảng 0-100')
    .optional()
    .pipe(z.number('Chiết khấu phải trong khoảng 0-100')),
  note: z
    .string()
    .trim()
    .max(500, 'Ghi chú tối đa 500 ký tự')
    .transform(emptyToUndefined),
  status: z.enum(OrderItemStatus),
};

export const orderItemFormSchema = z
  .object(orderItemFormFields)
  .transform(
    ({ itemLabel, itemUnit, itemRevision, itemImageUrl, ...item }) => item,
  );

export type OrderItemFormValue = z.input<typeof orderItemFormSchema>;
