import { z } from 'zod';

import { orderItemFormSchema } from '@/features/orders/schemas/order-item-form.schema';
import { fileFieldSchema } from '@/lib/file-field.schema';
import {
  Currency,
  OrderDiscountType,
  OrderStatus,
} from '@/lib/types/order.type';
import { PaymentTerm } from '@/lib/types/payment-term.type';
import {
  emptyToNull,
  optionalEnumNullable,
  toIsoDate,
} from '@/lib/zod-transforms';

export const updateOrderSchema = z.object({
  orderId: z.uuid(),
  partnerId: z.string().trim().min(1, 'Vui lòng chọn khách hàng'),
  partnerPersonId: z.string().trim().transform(emptyToNull),
  assignedUserId: z.string().trim().transform(emptyToNull),
  orderDate: z
    .string()
    .min(1, 'Vui lòng chọn ngày đặt hàng')
    .transform(toIsoDate),
  dueDate: z
    .string()
    .min(1, 'Vui lòng chọn ngày giao hàng yêu cầu')
    .transform(toIsoDate),
  buyerPoNo: z
    .string()
    .trim()
    .max(100, 'PO tối đa 100 ký tự')
    .transform(emptyToNull),
  consigneeAddress: z
    .string()
    .trim()
    .max(500, 'Địa chỉ tối đa 500 ký tự')
    .transform(emptyToNull),
  paymentTerm: optionalEnumNullable(PaymentTerm),
  currency: z.enum(Currency),
  exchangeRate: z
    .number('Tỷ giá phải là số dương')
    .positive('Tỷ giá phải là số dương')
    .optional()
    .pipe(z.number('Tỷ giá phải là số dương')),
  discountType: z.enum(OrderDiscountType),
  discountValue: z
    .number('Chiết khấu không được âm')
    .min(0, 'Chiết khấu không được âm')
    .optional()
    .pipe(z.number('Chiết khấu không được âm')),
  vatPercent: z
    .number('VAT phải trong khoảng 0-100')
    .min(0, 'VAT phải trong khoảng 0-100')
    .max(100, 'VAT phải trong khoảng 0-100')
    .optional()
    .pipe(z.number('VAT phải trong khoảng 0-100')),
  shippingFee: z
    .number('Phí vận chuyển không được âm')
    .min(0, 'Phí vận chuyển không được âm')
    .optional()
    .pipe(z.number('Phí vận chuyển không được âm')),
  status: z.enum(OrderStatus),
  note: z
    .string()
    .trim()
    .max(1000, 'Ghi chú tối đa 1000 ký tự')
    .transform(emptyToNull),
  internalNote: z
    .string()
    .trim()
    .max(1000, 'Ghi chú nội bộ tối đa 1000 ký tự')
    .transform(emptyToNull),
  items: z.array(orderItemFormSchema),
  files: z.array(fileFieldSchema),
});

export type UpdateOrderSchema = z.input<typeof updateOrderSchema>;

export const updateOrderFormDefaultValues: UpdateOrderSchema = {
  orderId: '',
  partnerId: '',
  partnerPersonId: '',
  assignedUserId: '',
  orderDate: '',
  dueDate: '',
  buyerPoNo: '',
  consigneeAddress: '',
  paymentTerm: PaymentTerm.IMMEDIATE,
  currency: Currency.VND,
  exchangeRate: 1,
  discountType: OrderDiscountType.PERCENT,
  discountValue: 0,
  vatPercent: 0,
  shippingFee: 0,
  status: OrderStatus.DRAFT,
  note: '',
  internalNote: '',
  items: [],
  files: [],
};
