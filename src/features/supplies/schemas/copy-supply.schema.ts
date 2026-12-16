import { z } from 'zod';

// Wire contract for POST /api/items/:id/copy on a SUPPLY — also the client-side onSubmit
// validator for CopySupplyDialog. Unlike a product copy, a supply copy takes a new `code`
// (the backend keeps `revision` at its default) and an optional new `name`.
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
