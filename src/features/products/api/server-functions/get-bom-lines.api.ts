import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import type { BomLine } from '@/lib/types/bom-line.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetBomLinesErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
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
