import { z } from 'zod';

export const updatePositionSchema = z.object({
  positionId: z.uuid(),
  departmentId: z.uuid(),
  code: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập mã chức vụ')
    .max(50, 'Mã chức vụ tối đa 50 ký tự'),
  name: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập tên chức vụ')
    .max(100, 'Tên chức vụ tối đa 100 ký tự'),
});

export type UpdatePositionSchema = z.input<typeof updatePositionSchema>;
