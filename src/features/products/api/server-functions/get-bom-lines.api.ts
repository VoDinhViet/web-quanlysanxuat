import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import type { BomLine } from '@/lib/types/bom-line.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetBomLinesErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'item.error.not_found':
      return 'Không tìm thấy sản phẩm.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getBomLines = createServerFn({ method: 'GET' })
  .validator(z.object({ productId: z.uuid() }))
  .handler(async ({ data }): Promise<BomLine[]> => {
    try {
      const response = await http.get<BomLine[]>(
        `/api/items/${data.productId}/bom`,
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getBomLines');
      throw new Error(resolveGetBomLinesErrorMessage(error));
    }
  });
