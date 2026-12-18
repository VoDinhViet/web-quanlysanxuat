import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveConfirmProductBomErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'item.error.not_found':
      return 'Không tìm thấy sản phẩm.';
    case 'item.error.supply_not_allowed':
      return 'Vật tư không có BOM để xác nhận.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

// Marks a BOM converted from Parts as reviewed, so orders for the product can be approved.
export const confirmProductBom = createServerFn({ method: 'POST' })
  .validator(z.object({ productId: z.uuid() }))
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.post(`/api/items/${data.productId}/bom/confirm`);
    } catch (error) {
      logHttpError(error, 'confirmProductBom');

      throw new Error(resolveConfirmProductBomErrorMessage(error));
    }
  });
