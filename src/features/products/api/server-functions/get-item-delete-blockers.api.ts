import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import type { ItemDeleteBlockers } from '@/lib/types/item.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetItemDeleteBlockersErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'item.error.not_found':
      return 'Không tìm thấy sản phẩm/vật tư.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xoá sản phẩm/vật tư.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getItemDeleteBlockers = createServerFn({ method: 'GET' })
  .validator(z.object({ itemId: z.uuid() }))
  .handler(async ({ data }): Promise<ItemDeleteBlockers> => {
    try {
      const response = await http.get<ItemDeleteBlockers>(
        `/api/items/${data.itemId}/delete-blockers`,
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getItemDeleteBlockers');

      throw new Error(resolveGetItemDeleteBlockersErrorMessage(error));
    }
  });
