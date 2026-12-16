import { z } from 'zod';

import { customerContactsSchema } from '@/features/customers/schemas/customer-contact.schema';
import { CustomerStatus } from '@/lib/types/customer.type';
import { emptyToUndefined, refineOptionalEmail } from '@/lib/zod-transforms';

// Wire contract for POST /api/customers — also the client-side onSubmit validator for
// CreateCustomerForm. Every optional field transforms "" straight to undefined here, so the
// parsed value is already wire-ready — no separate mapping step. Deliberately shares no field
// definitions with update-customer.schema.ts: the two flows evolve independently.
export const createCustomerSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(1, 'Vui lòng nhập mã khách hàng')
      .max(50, 'Mã khách hàng tối đa 50 ký tự'),
    name: z
      .string()
      .trim()
      .min(1, 'Vui lòng nhập tên khách hàng')
      .max(255, 'Tên khách hàng tối đa 255 ký tự'),
    customerGroupId: z.string().trim().min(1, 'Vui lòng chọn nhóm khách hàng'),
    taxCode: z
      .string()
      .trim()
      .max(50, 'Mã số thuế tối đa 50 ký tự')
      .transform(emptyToUndefined),
    phoneNumber: z
      .string()
      .trim()
      .refine(
        (value) => value === '' || /^\+?\d{8,15}$/.test(value),
        'Số điện thoại không hợp lệ — chỉ nhận chữ số (có thể có dấu "+" ở đầu), 8-15 chữ số.',
      )
      .max(30, 'Số điện thoại tối đa 30 ký tự')
      .transform(emptyToUndefined),
    email: z.string().trim().transform(emptyToUndefined),
    address: z
      .string()
      .trim()
      .max(500, 'Địa chỉ tối đa 500 ký tự')
      .transform(emptyToUndefined),
    note: z
      .string()
      .trim()
      .max(1000, 'Ghi chú tối đa 1000 ký tự')
      .transform(emptyToUndefined),
    status: z.enum(CustomerStatus),
    contacts: customerContactsSchema,
  })
  .superRefine(refineOptionalEmail('email'));

export type CreateCustomerSchema = z.input<typeof createCustomerSchema>;

export const createCustomerFormDefaultValues: CreateCustomerSchema = {
  code: '',
  name: '',
  customerGroupId: '',
  taxCode: '',
  phoneNumber: '',
  email: '',
  address: '',
  note: '',
  status: CustomerStatus.ACTIVE,
  contacts: [],
};
