import { z } from 'zod';

import { FulfillmentType } from '@/lib/types/outbound-order.type';

export const createOutboundOrderItemSchema = z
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

export type CreateOutboundOrderItemValue = z.input<
  typeof createOutboundOrderItemSchema
>;

export const createOutboundOrderSchema = z.object({
  partnerId: z.string().trim().min(1, 'Vui lòng chọn khách hàng'),
  fulfillmentDate: z.string().trim().min(1, 'Vui lòng chọn ngày giao'),
  fulfillmentType: z.enum(FulfillmentType),
  note: z.string().trim(),
  deliveryAddress: z.string().trim(),
  receiverName: z.string().trim(),
  receiverPhone: z.string().trim(),
  vehicle: z.string().trim(),
  items: z
    .array(createOutboundOrderItemSchema)
    .min(1, 'Cần chọn ít nhất một dòng cần giao'),
});

export type CreateOutboundOrderSchema = z.input<
  typeof createOutboundOrderSchema
>;

export const createOutboundOrderFormDefaultValues: CreateOutboundOrderSchema = {
  partnerId: '',
  fulfillmentDate: '',
  fulfillmentType: FulfillmentType.STANDARD,
  note: '',
  deliveryAddress: '',
  receiverName: '',
  receiverPhone: '',
  vehicle: '',
  items: [],
};
