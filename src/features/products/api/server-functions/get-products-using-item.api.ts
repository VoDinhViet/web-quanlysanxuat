import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import type { ProductUsingItem } from '@/lib/types/bom-line.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetProductsUsingItemErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'item.error.not_found':
      return 'Không tìm thấy sản phẩm.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getProductsUsingItem = createServerFn({ method: 'GET' })
  .validator(z.object({ itemId: z.uuid() }))
  .handler(async ({ data }): Promise<ProductUsingItem[]> => {
    try {
      const response = await http.get<ProductUsingItem[]>(
        `/api/items/${data.itemId}/used-in`,
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getProductsUsingItem');

      throw new Error(resolveGetProductsUsingItemErrorMessage(error));
    }
  });
