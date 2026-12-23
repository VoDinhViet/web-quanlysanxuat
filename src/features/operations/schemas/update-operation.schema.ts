import { z } from 'zod';

import { OperationStatus, OperationType } from '@/lib/types/operation.type';
import { emptyToNull } from '@/lib/zod-transforms';

export const updateOperationSchema = z.object({
  operationId: z.uuid(),
  code: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập mã công đoạn')
    .max(50, 'Mã công đoạn tối đa 50 ký tự'),
  name: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập tên công đoạn')
    .max(255, 'Tên công đoạn tối đa 255 ký tự'),
  type: z.enum(OperationType),
  note: z
    .string()
    .trim()
    .max(1000, 'Ghi chú tối đa 1000 ký tự')
    .transform(emptyToNull),
  status: z.enum(OperationStatus),
});

export type UpdateOperationSchema = z.input<typeof updateOperationSchema>;

export const updateOperationFormDefaultValues: UpdateOperationSchema = {
  operationId: '',
  code: '',
  name: '',
  type: OperationType.INHOUSE,
  note: '',
  status: OperationStatus.ACTIVE,
};
