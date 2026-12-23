import { z } from 'zod';

export const copyProductSchema = z.object({
  itemId: z.uuid(),
  revision: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập phiên bản')
    .max(50, 'Phiên bản tối đa 50 ký tự'),
});

export type CopyProductSchema = z.input<typeof copyProductSchema>;
