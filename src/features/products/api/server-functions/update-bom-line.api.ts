import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';

import { updateBomLineSchema } from '@/features/products/schemas/update-bom-line.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveUpdateBomLineErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'bom_item.error.not_found':
      return 'Không tìm thấy dòng BOM.';
    case 'bom_item.error.duplicate':
      return 'Công đoạn này đã có dòng của mã đó.';
    case 'bom_item.error.quantity_not_integer':
      return 'Số lượng sản phẩm trong BOM phải là số nguyên.';
    case 'bom_operation.error.not_found':
      return 'Công đoạn đã chọn không còn thuộc sản phẩm này.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

const updateBomLineInputSchema = updateBomLineSchema.extend({
  productId: z.uuid(),
});

export const updateBomLine = createServerFn({ method: 'POST' })
  .validator(updateBomLineInputSchema)
  .handler(async ({ data }): Promise<void> => {
    try {
      const { productId, bomLineId, ...payload } = data;
      await http.patch(
        `/api/items/${productId}/bom/lines/${bomLineId}`,
        payload,
      );
    } catch (error) {
      logHttpError(error, 'updateBomLine');

      throw new Error(resolveUpdateBomLineErrorMessage(error));
    }
  });
