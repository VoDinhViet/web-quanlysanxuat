import { z } from 'zod';

import { partnerPeopleSchema } from '@/features/business-partners/schemas/partner-person.schema';
import { PartnerStatus } from '@/lib/types/business-partner.type';
import { emptyToNull, optionalEmail } from '@/lib/zod-transforms';

export const updateBusinessPartnerSchema = z.object({
  partnerId: z.uuid(),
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
    .transform(emptyToNull),
  phoneNumber: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || /^\+?\d{8,15}$/.test(value),
      'Số điện thoại không hợp lệ — chỉ nhận chữ số (có thể có dấu "+" ở đầu), 8-15 chữ số.',
    )
    .max(30, 'Số điện thoại tối đa 30 ký tự')
    .transform(emptyToNull),
  email: optionalEmail().transform((value) => value ?? null),
  address: z
    .string()
    .trim()
    .max(500, 'Địa chỉ tối đa 500 ký tự')
    .transform(emptyToNull),
  note: z
    .string()
    .trim()
    .max(1000, 'Ghi chú tối đa 1000 ký tự')
    .transform(emptyToNull),
  status: z.enum(PartnerStatus),
  people: partnerPeopleSchema,
});

export type UpdateBusinessPartnerSchema = z.input<
  typeof updateBusinessPartnerSchema
>;

export const updateBusinessPartnerFormDefaultValues: UpdateBusinessPartnerSchema =
  {
    partnerId: '',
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
