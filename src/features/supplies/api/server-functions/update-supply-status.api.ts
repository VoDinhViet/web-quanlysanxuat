import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';

import { updateSupplyStatusSchema } from '@/features/supplies/schemas/update-supply-status.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveUpdateSupplyStatusErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'item.error.not_found':
      return 'Không tìm thấy vật tư.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền thực hiện thao tác này.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const updateSupplyStatus = createServerFn({ method: 'POST' })
  .validator(updateSupplyStatusSchema)
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.patch(`/api/items/${data.supplyId}`, {
        status: data.status,
      });
    } catch (error) {
      logHttpError(error, 'updateSupplyStatus');

      throw new Error(resolveUpdateSupplyStatusErrorMessage(error));
    }
  });
