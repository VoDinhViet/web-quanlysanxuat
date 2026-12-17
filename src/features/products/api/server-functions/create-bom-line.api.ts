import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';

import { createBomLineSchema } from '@/features/products/schemas/create-bom-line.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveCreateBomLineErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'item.error.not_found':
      return 'Không tìm thấy sản phẩm hoặc vật tư.';
    case 'item.error.supply_not_allowed':
      return 'Vật tư không có cấu trúc BOM.';
    case 'bom_line.error.product_cycle':
      return 'Không thêm được: sản phẩm này đang chứa chính sản phẩm hiện tại.';
    case 'bom_item.error.duplicate':
      return 'Công đoạn này đã có dòng của mã đó. Hãy sửa số lượng dòng có sẵn.';
    case 'bom_item.error.quantity_not_integer':
      return 'Số lượng sản phẩm trong BOM phải là số nguyên.';
    case 'bom_operation.error.not_found':
      return 'Công đoạn đã chọn không còn thuộc sản phẩm này.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

const createBomLineInputSchema = createBomLineSchema.extend({
  productId: z.uuid(),
});

export const createBomLine = createServerFn({ method: 'POST' })
  .validator(createBomLineInputSchema)
  .handler(async ({ data }): Promise<void> => {
    try {
      const { productId, ...payload } = data;
      await http.post(`/api/items/${productId}/bom/lines`, payload);
    } catch (error) {
      logHttpError(error, 'createBomLine');

      throw new Error(resolveCreateBomLineErrorMessage(error));
    }
  });
