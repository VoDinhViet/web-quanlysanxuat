import { z } from 'zod';

import { fileFieldSchema, imageFieldSchema } from '@/lib/file-field.schema';
import { ItemStatus } from '@/lib/types/item.type';
import { emptyToNull, emptyToUndefined } from '@/lib/zod-transforms';

export const updateProductSchema = z.object({
  itemId: z.uuid(),
  code: z
    .string()
    .trim()
    .max(50, 'Mã sản phẩm tối đa 50 ký tự')
    .transform(emptyToUndefined),
  revision: z
    .string()
    .trim()
    .max(50, 'Phiên bản tối đa 50 ký tự')
    .transform(emptyToUndefined),
  name: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập tên sản phẩm')
    .max(255, 'Tên sản phẩm tối đa 255 ký tự'),
  unitId: z.string().trim().min(1, 'Vui lòng chọn đơn vị tính'),
  partnerId: z.string().trim().transform(emptyToNull),
  image: imageFieldSchema,
  files: z.array(fileFieldSchema),
  status: z.enum(ItemStatus),
  note: z
    .string()
    .trim()
    .max(1000, 'Ghi chú tối đa 1000 ký tự')
    .transform(emptyToNull),
});

export type UpdateProductSchema = z.input<typeof updateProductSchema>;

export const updateProductFormDefaultValues: UpdateProductSchema = {
  itemId: '',
  code: '',
  revision: '',
  name: '',
  unitId: '',
  partnerId: '',
  image: null,
  files: [],
  status: ItemStatus.ACTIVE,
  note: '',
};
