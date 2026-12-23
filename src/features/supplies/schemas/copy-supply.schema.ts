import { z } from 'zod';

export const copySupplySchema = z.object({
  itemId: z.uuid(),
  code: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập mã vật tư')
    .max(50, 'Mã vật tư tối đa 50 ký tự'),
  name: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập tên vật tư')
    .max(255, 'Tên vật tư tối đa 255 ký tự'),
});

export type CopySupplySchema = z.input<typeof copySupplySchema>;
