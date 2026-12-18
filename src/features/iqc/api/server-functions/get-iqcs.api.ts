import { createServerFn } from '@tanstack/react-start';

import { iqcSearchSchema } from '@/features/iqc/schemas/iqc-search.schema';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import type { Iqc } from '@/lib/types/iqc.type';
import type { PaginatedResponse } from '@/lib/types/pagination.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetIqcsErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xem danh sách IQC.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getIqcs = createServerFn({ method: 'GET' })
  .validator(iqcSearchSchema)
  .handler(async ({ data }): Promise<PaginatedResponse<Iqc>> => {
    try {
      const response = await http.get<PaginatedResponse<Iqc>>('/api/iqc', {
        params: data,
      });

      return response.data;
    } catch (error) {
      logHttpError(error, 'getIqcs');

      throw new Error(resolveGetIqcsErrorMessage(error));
    }
  });
