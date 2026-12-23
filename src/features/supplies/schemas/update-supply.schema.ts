import { z } from 'zod';

import { imageFieldSchema } from '@/lib/file-field.schema';
import { ItemStatus } from '@/lib/types/item.type';
import { emptyToNull } from '@/lib/zod-transforms';

export const updateSupplySchema = z.object({
  supplyId: z.uuid(),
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
  unitId: z.string().trim().min(1, 'Vui lòng chọn đơn vị tính'),
  partnerId: z.string().trim().transform(emptyToNull),
  itemCategoryId: z.string().trim().transform(emptyToNull),
  image: imageFieldSchema,
  status: z.enum(ItemStatus),
  note: z
    .string()
    .trim()
    .max(1000, 'Ghi chú tối đa 1000 ký tự')
    .transform(emptyToNull),

  supplierId: z.string().trim().transform(emptyToNull),
  minStock: z
    .number('Định mức tồn tối thiểu phải là số không âm')
    .min(0, 'Định mức tồn tối thiểu phải là số không âm')
    .default(0),
  vatPercent: z
    .number('Vui lòng nhập thuế suất VAT')
    .min(0, 'Thuế suất VAT phải từ 0 đến 100')
    .max(100, 'Thuế suất VAT phải từ 0 đến 100')
    .optional()
    .pipe(z.number('Vui lòng nhập thuế suất VAT')),
  supplyGrade: z
    .string()
    .trim()
    .max(255, 'Mác vật liệu tối đa 255 ký tự')
    .transform(emptyToNull),
  technicalStandard: z
    .string()
    .trim()
    .max(255, 'Tiêu chuẩn kỹ thuật tối đa 255 ký tự')
    .transform(emptyToNull),
  dimensions: z
    .string()
    .trim()
    .max(255, 'Kích thước / độ dày tối đa 255 ký tự')
    .transform(emptyToNull),
  specificWeight: z
    .number('Trọng lượng riêng phải là số không âm')
    .min(0, 'Trọng lượng riêng phải là số không âm')
    .optional()
    .transform((value) => value ?? null),
  colorSurface: z
    .string()
    .trim()
    .max(255, 'Màu sắc / bề mặt tối đa 255 ký tự')
    .transform(emptyToNull),
  description: z
    .string()
    .trim()
    .max(2000, 'Mô tả chi tiết tối đa 2000 ký tự')
    .transform(emptyToNull),
  origin: z
    .string()
    .trim()
    .max(255, 'Xuất xứ tối đa 255 ký tự')
    .transform(emptyToNull),
  leadTime: z
    .string()
    .trim()
    .max(100, 'Thời gian giao hàng tối đa 100 ký tự')
    .transform(emptyToNull),
});

export type UpdateSupplySchema = z.input<typeof updateSupplySchema>;

export const updateSupplyFormDefaultValues: UpdateSupplySchema = {
  supplyId: '',
  code: '',
  name: '',
  unitId: '',
  partnerId: '',
  itemCategoryId: '',
  image: null,
  status: ItemStatus.ACTIVE,
  note: '',
  supplierId: '',
  minStock: 0,
  vatPercent: 10,
  supplyGrade: '',
  technicalStandard: '',
  dimensions: '',
  specificWeight: undefined,
  colorSurface: '',
  description: '',
  origin: '',
  leadTime: '',
};
