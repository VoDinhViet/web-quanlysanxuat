import { z } from 'zod';

import { emptyToUndefined, refineOptionalEmail } from '@/lib/zod-transforms';

// One person row shared by the create and update partner schemas. `isPrimary` has no UI — the
// array transform below marks the first row primary, matching the list page's "Người liên hệ
// chính" column. The whole list is submitted every time (never partially patched), so there's no
// PATCH-specific "clear a field" semantics here — unlike the partner's own top-level profile
// fields. `id` tells the BE to edit that person in place, so orders pointing at it keep it.
const partnerPersonFields = {
  id: z.uuid().optional(),
  name: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập họ và tên')
    .max(255, 'Họ và tên tối đa 255 ký tự'),
  position: z.string().trim().transform(emptyToUndefined),
  phoneNumber: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || /^\+?\d{8,15}$/.test(value),
      'Số điện thoại không hợp lệ — chỉ nhận chữ số (có thể có dấu "+" ở đầu), 8-15 chữ số.',
    )
    .transform(emptyToUndefined),
  email: z.string().trim().transform(emptyToUndefined),
  note: z.string().trim().transform(emptyToUndefined),
};

export const partnerPeopleSchema = z
  .array(z.object(partnerPersonFields))
  .transform((people) =>
    people.map((person, index) => ({ ...person, isPrimary: index === 0 })),
  );

// Validation for the add/edit person dialog's own form. Unlike the array element schema it
// keeps raw string fields (no empty->undefined transform) so the parsed value stays assignable
// to the `people` field-array element (`PartnerPersonInput`). The empty->undefined mapping
// happens once, at final submit, via `partnerPeopleSchema` above.
export const partnerPersonFormSchema = z
  .object({
    id: z.uuid().optional(),
    name: z
      .string()
      .trim()
      .min(1, 'Vui lòng nhập họ và tên')
      .max(255, 'Họ và tên tối đa 255 ký tự'),
    position: z.string().trim(),
    phoneNumber: z
      .string()
      .trim()
      .refine(
        (value) => value === '' || /^\+?\d{8,15}$/.test(value),
        'Số điện thoại không hợp lệ — chỉ nhận chữ số (có thể có dấu "+" ở đầu), 8-15 chữ số.',
      ),
    email: z.string().trim(),
    note: z.string().trim(),
  })
  .superRefine(refineOptionalEmail('email'));

// One person row as the form/dialog edits it (before the array transform adds `isPrimary`).
// Shared by the people table and its add/edit dialog.
export type PartnerPersonInput = z.input<typeof partnerPersonFormSchema>;
