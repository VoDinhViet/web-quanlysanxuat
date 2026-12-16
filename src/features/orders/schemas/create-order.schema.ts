import { z } from 'zod';

import { orderItemFormSchema } from '@/features/orders/schemas/order-item-form.schema';
import { fileFieldSchema } from '@/lib/file-field.schema';
import { Currency, OrderDiscountType } from '@/lib/types/order.type';
import { PaymentTerm } from '@/lib/types/payment-term.type';
import {
  emptyToUndefined,
  optionalEnum,
  toIsoDate,
} from '@/lib/zod-transforms';

// Wire contract for POST /api/orders — also the client-side onSubmit validator for
// CreateOrderForm. Every optional field transforms "" straight to undefined here, so the
// parsed value is already wire-ready — no separate mapping step. Deliberately shares no
// field definitions with update-order.schema.ts: on a PATCH, an omitted key means "leave
// unchanged" rather than "not provided", so the two flows need different empty-string
// transforms (undefined here vs. null there) and must evolve independently. No contact
// snapshot fields — the backend dropped `contactName`/`contactPhone`/`contactEmail`; contact
// details are read through the `partner` relation instead (see order.type.ts's `OrderBusinessPartnerRef`).
export const createOrderSchema = z.object({
  partnerId: z.string().trim().min(1, 'Vui lòng chọn khách hàng'),
  partnerPersonId: z.string().trim().transform(emptyToUndefined),
  assignedUserId: z.string().trim().transform(emptyToUndefined),
  orderDate: z
    .string()
    .min(1, 'Vui lòng chọn ngày đặt hàng')
    .transform(toIsoDate),
  // Required even though the DB column is nullable — CreateOrderReqDto declares
  // it non-optional (see be-quanlysanxuat create-order.req.dto.ts).
  dueDate: z
    .string()
    .min(1, 'Vui lòng chọn ngày giao hàng yêu cầu')
    .transform(toIsoDate),
  buyerPoNo: z
    .string()
    .trim()
    .max(100, 'PO tối đa 100 ký tự')
    .transform(emptyToUndefined),
  consigneeAddress: z
    .string()
    .trim()
    .max(500, 'Địa chỉ tối đa 500 ký tự')
    .transform(emptyToUndefined),
  paymentTerm: optionalEnum(PaymentTerm),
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
  note: z
    .string()
    .trim()
    .max(1000, 'Ghi chú tối đa 1000 ký tự')
    .transform(emptyToUndefined),
  internalNote: z
    .string()
    .trim()
    .max(1000, 'Ghi chú nội bộ tối đa 1000 ký tự')
    .transform(emptyToUndefined),
  items: z.array(orderItemFormSchema),
  files: z.array(fileFieldSchema),
});

export type CreateOrderSchema = z.input<typeof createOrderSchema>;

export const createOrderFormDefaultValues: CreateOrderSchema = {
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
  note: '',
  internalNote: '',
  items: [],
  files: [],
};
