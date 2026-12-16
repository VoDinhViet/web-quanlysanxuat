import { z } from 'zod';

import { partnerPeopleSchema } from '@/features/business-partners/schemas/partner-person.schema';
import { PartnerStatus } from '@/lib/types/business-partner.type';
import { emptyToUndefined, refineOptionalEmail } from '@/lib/zod-transforms';

// Wire contract for POST /api/business-partners — also the client-side onSubmit validator for
// CreateBusinessPartnerForm. Every optional field transforms "" straight to undefined here, so the
// parsed value is already wire-ready — no separate mapping step. Deliberately shares no field
// definitions with update-business-partner.schema.ts: the two flows evolve independently.
export const createBusinessPartnerSchema = z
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
    partnerGroupId: z.string().trim().min(1, 'Vui lòng chọn nhóm khách hàng'),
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
    status: z.enum(PartnerStatus),
    people: partnerPeopleSchema,
  })
  .superRefine(refineOptionalEmail('email'));

export type CreateBusinessPartnerSchema = z.input<
  typeof createBusinessPartnerSchema
>;

export const createBusinessPartnerFormDefaultValues: CreateBusinessPartnerSchema =
  {
    code: '',
    name: '',
    partnerGroupId: '',
    taxCode: '',
    phoneNumber: '',
    email: '',
    address: '',
    note: '',
    status: PartnerStatus.ACTIVE,
    people: [],
  };
