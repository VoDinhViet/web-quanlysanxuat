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

// Wire contract for PATCH /api/orders/:orderId — also the client-side onSubmit validator
// for UpdateOrderForm. `orderId` lives directly in the form's own state (the update flow's
// sections are its own components, not shared with CreateOrderForm, so there's no
// withForm-invariance conflict), so mutationFn receives the form value as-is — no manual id
// merge at the call site. Deliberately shares no field definitions with
// create-order.schema.ts: on a PATCH an omitted key means "leave unchanged", not "not
// provided", so every optional field here transforms ""→null (an explicit clear) instead of
// ""→undefined — see UpdateOrderReqDto's `nullable: true` fields on the backend. Also carries
// `status`, which CreateOrderReqDto has no field for (the backend defaults a new order to
// DRAFT). No contact snapshot fields — see create-order.schema.ts's comment.
export const updateOrderSchema = z.object({
  orderId: z.uuid(),
  customerId: z.string().trim().min(1, 'Vui lòng chọn khách hàng'),
  customerContactId: z.string().trim().transform(emptyToNull),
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
  // Only present on the update flow — CreateOrderReqDto has no field for it, the backend
  // defaults a new order to DRAFT.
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
  // Replace-all on the backend: an empty array clears the set, an omitted key keeps the
  // existing one. The form always sends both, so a save always replaces the full set.
  items: z.array(orderItemFormSchema),
  files: z.array(fileFieldSchema),
});

export type UpdateOrderSchema = z.input<typeof updateOrderSchema>;

// Type template only — `withForm`'s child sections (UpdateOrderInfoSection.tsx etc.) need a
// value of this shape to infer `AppFieldExtendedReactFormApi<UpdateOrderSchema>`; the mounted
// form's real defaults come from UpdateOrderForm.tsx's own getOrderDefaultValues(order, items)
// call, same relationship as createOrderFormDefaultValues in create-order.schema.ts.
export const updateOrderFormDefaultValues: UpdateOrderSchema = {
  orderId: '',
  customerId: '',
  customerContactId: '',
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
