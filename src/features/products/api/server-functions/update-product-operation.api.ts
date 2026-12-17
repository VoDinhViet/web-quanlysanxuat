import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';

import { updateProductOperationSchema } from '@/features/products/schemas/update-product-operation.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveUpdateProductOperationErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'item.error.not_found':
      return 'Không tìm thấy sản phẩm.';
    case 'bom_operation.error.not_found':
      return 'Không tìm thấy công đoạn của sản phẩm.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

const updateProductOperationInputSchema = updateProductOperationSchema.extend({
  productId: z.uuid(),
  productOperationId: z.uuid(),
});

export const updateProductOperation = createServerFn({ method: 'POST' })
  .validator(updateProductOperationInputSchema)
  .handler(async ({ data }): Promise<void> => {
    try {
      const { productId, productOperationId, ...payload } = data;
      await http.patch(
        `/api/items/${productId}/operations/${productOperationId}`,
        payload,
      );
    } catch (error) {
      logHttpError(error, 'updateProductOperation');

      throw new Error(resolveUpdateProductOperationErrorMessage(error));
    }
  });
