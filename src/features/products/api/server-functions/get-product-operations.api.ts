import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import type { ProductOperation } from '@/lib/types/operation.type';
import type { PaginatedResponse } from '@/lib/types/pagination.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetProductOperationsErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'item.error.not_found':
      return 'Không tìm thấy sản phẩm.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getProductOperations = createServerFn({ method: 'GET' })
  .validator(z.object({ productId: z.uuid() }))
  .handler(async ({ data }): Promise<PaginatedResponse<ProductOperation>> => {
    try {
      const response = await http.get<PaginatedResponse<ProductOperation>>(
        `/api/items/${data.productId}/operations`,
        { params: { limit: 100 } },
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getProductOperations');

      throw new Error(resolveGetProductOperationsErrorMessage(error));
    }
  });
