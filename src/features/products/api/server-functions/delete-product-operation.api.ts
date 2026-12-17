import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveDeleteProductOperationErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'item.error.not_found':
      return 'Không tìm thấy sản phẩm.';
    case 'bom_operation.error.not_found':
      return 'Không tìm thấy công đoạn của sản phẩm.';
    case 'product_operation.error.in_use':
      return 'Công đoạn còn vật tư hoặc sản phẩm gắn vào. Hãy chuyển các dòng đó sang công đoạn khác trước khi xoá.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const deleteProductOperation = createServerFn({ method: 'POST' })
  .validator(z.object({ productId: z.uuid(), productOperationId: z.uuid() }))
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.delete(
        `/api/items/${data.productId}/operations/${data.productOperationId}`,
      );
    } catch (error) {
      logHttpError(error, 'deleteProductOperation');

      throw new Error(resolveDeleteProductOperationErrorMessage(error));
    }
  });
