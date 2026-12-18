import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

import { createProductOperationSchema } from '@/features/products/schemas/create-product-operation.schema';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveCreateProductOperationErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'item.error.not_found':
      return 'Không tìm thấy sản phẩm.';
    case 'item.error.supply_not_allowed':
      return 'Vật tư không có công đoạn.';
    case 'operation.error.not_found':
      return 'Không tìm thấy công đoạn trong danh mục.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

const createProductOperationInputSchema = createProductOperationSchema.extend({
  productId: z.uuid(),
  sortOrder: z.number().int().min(0),
});

export const createProductOperation = createServerFn({ method: 'POST' })
  .validator(createProductOperationInputSchema)
  .handler(async ({ data }): Promise<void> => {
    try {
      const { productId, ...payload } = data;
      await http.post(`/api/items/${productId}/operations`, payload);
    } catch (error) {
      logHttpError(error, 'createProductOperation');

      throw new Error(resolveCreateProductOperationErrorMessage(error));
    }
  });
