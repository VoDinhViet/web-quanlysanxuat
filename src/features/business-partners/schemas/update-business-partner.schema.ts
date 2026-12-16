import { z } from 'zod';

import { partnerPeopleSchema } from '@/features/business-partners/schemas/partner-person.schema';
import { PartnerStatus } from '@/lib/types/business-partner.type';
import { emptyToNull, optionalEmail } from '@/lib/zod-transforms';

// Wire contract for PATCH /api/business-partners/:id — also the client-side onSubmit validator for
// UpdateBusinessPartnerForm. `partnerId` lives directly in the form's own state (the update flow's
// sections are its own components, not shared with CreateBusinessPartnerForm, so there's no
// withForm-invariance conflict), so mutationFn receives the form value as-is — no manual id
// merge at the call site. Deliberately shares no field definitions with create-business-partner.schema.ts:
// on a PATCH an omitted key means "leave unchanged", not "not provided", so every optional field
// here transforms ""→null (an explicit clear) instead of ""→undefined — see UpdateBusinessPartnerReqDto's
// `nullable: true` fields on the backend.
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
  // optionalEmail() transforms ""→undefined; a PATCH needs an explicit null to actually clear
  // the field (an omitted key means "leave unchanged"), so re-map the last step.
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

// Only used for withForm's type inference in the update flow's own sections — the real values
// always come from UpdateBusinessPartnerForm's own `defaultValues`, so placeholders here are harmless.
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
