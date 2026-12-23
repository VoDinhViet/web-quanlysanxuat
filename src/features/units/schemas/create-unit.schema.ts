import { z } from 'zod';

import { UnitStatus, UnitType } from '@/lib/types/unit.type';

export const createUnitSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập mã đơn vị tính')
    .max(50, 'Mã đơn vị tính tối đa 50 ký tự'),
  name: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập tên đơn vị tính')
    .max(100, 'Tên đơn vị tính tối đa 100 ký tự'),
  type: z.enum(UnitType),
  status: z.enum(UnitStatus),
});

export type CreateUnitSchema = z.input<typeof createUnitSchema>;

export const createUnitFormDefaultValues: CreateUnitSchema = {
  code: '',
  name: '',
  type: UnitType.QUANTITY,
  status: UnitStatus.ACTIVE,
};
