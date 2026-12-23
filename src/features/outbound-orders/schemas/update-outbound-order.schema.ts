import { z } from 'zod';

import { FulfillmentType } from '@/lib/types/outbound-order.type';

export const updateOutboundOrderItemSchema = z
  .object({
    orderItemId: z.string().trim().min(1),
    productionJobId: z.string().nullable(),
    quantity: z
      .number('SL giao OK không được âm')
      .nonnegative('SL giao OK không được âm')
      .optional()
      .pipe(z.number('SL giao OK không được âm')),
    ngQuantity: z.number().nonnegative('SL giao NG không được âm'),
    note: z.string().trim().max(500, 'Ghi chú tối đa 500 ký tự'),
  })
  .refine((item) => item.quantity + item.ngQuantity > 0, {
    message: 'SL giao OK + NG phải lớn hơn 0',
    path: ['quantity'],
  });

export type UpdateOutboundOrderItemValue = z.input<
  typeof updateOutboundOrderItemSchema
>;

export const updateOutboundOrderSchema = z.object({
  outboundOrderId: z.uuid(),
  fulfillmentDate: z.string().trim().min(1, 'Vui lòng chọn ngày giao'),
  fulfillmentType: z.enum(FulfillmentType),
  note: z.string().trim(),
  deliveryAddress: z.string().trim(),
  receiverName: z.string().trim(),
  receiverPhone: z.string().trim(),
  vehicle: z.string().trim(),
  items: z
    .array(updateOutboundOrderItemSchema)
    .min(1, 'Cần ít nhất một dòng giao hàng'),
});

export type UpdateOutboundOrderSchema = z.input<
  typeof updateOutboundOrderSchema
>;

export const updateOutboundOrderFormDefaultValues: UpdateOutboundOrderSchema = {
  outboundOrderId: '',
  fulfillmentDate: '',
  fulfillmentType: FulfillmentType.STANDARD,
  note: '',
  deliveryAddress: '',
  receiverName: '',
  receiverPhone: '',
  vehicle: '',
  items: [],
};
