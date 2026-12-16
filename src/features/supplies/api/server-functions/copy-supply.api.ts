import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';

import { copySupplySchema } from '@/features/supplies/schemas/copy-supply.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveCopySupplyErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'item.error.not_found':
      return 'Không tìm thấy vật tư.';
    case 'item.error.code_exists':
      return 'Mã vật tư đã tồn tại.';
    case 'item.error.supply_code_required':
      return 'Vui lòng nhập mã vật tư.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền thực hiện thao tác này.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

// POST /api/items/:id/copy — the backend returns 204; the caller invalidates ["supplies"].
export const copySupply = createServerFn({ method: 'POST' })
  .validator(copySupplySchema)
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.post(`/api/items/${data.itemId}/copy`, {
        code: data.code,
        name: data.name,
      });
    } catch (error) {
      logHttpError(error, 'copySupply');

      throw new Error(resolveCopySupplyErrorMessage(error));
    }
  });
