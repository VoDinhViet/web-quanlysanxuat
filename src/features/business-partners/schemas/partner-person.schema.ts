import { z } from 'zod';

import { emptyToUndefined, refineOptionalEmail } from '@/lib/zod-transforms';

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

export type PartnerPersonInput = z.input<typeof partnerPersonFormSchema>;
