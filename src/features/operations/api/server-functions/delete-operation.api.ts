import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveDeleteOperationErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'operation.error.not_found':
      return 'Không tìm thấy công đoạn.';
    case 'operation.error.in_use':
      return 'Công đoạn đang được dùng trong quy trình/BOM, không thể xoá.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xoá công đoạn.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const deleteOperation = createServerFn({ method: 'POST' })
  .validator(z.object({ operationId: z.uuid() }))
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.delete(`/api/operations/${data.operationId}`);
    } catch (error) {
      logHttpError(error, 'deleteOperation');

      throw new Error(resolveDeleteOperationErrorMessage(error));
    }
  });
