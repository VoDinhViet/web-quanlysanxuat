import { z } from 'zod';

export const createPositionSchema = z.object({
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

export type CreatePositionSchema = z.input<typeof createPositionSchema>;

export const createPositionFormDefaultValues = (
  departmentId: string,
): CreatePositionSchema => ({
  departmentId,
  code: '',
  name: '',
});
