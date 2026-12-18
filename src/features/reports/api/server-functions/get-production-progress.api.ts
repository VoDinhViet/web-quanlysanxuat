import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import type { ProductionProgress } from '@/lib/types/report.type';

const getProductionProgressParamsSchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetProductionProgressErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xem tiến độ sản xuất.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getProductionProgress = createServerFn({ method: 'GET' })
  .validator(getProductionProgressParamsSchema)
  .handler(async ({ data }): Promise<ProductionProgress> => {
    try {
      const response = await http.get<ProductionProgress>(
        '/api/reports/production-progress',
        { params: data },
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getProductionProgress');

      throw new Error(resolveGetProductionProgressErrorMessage(error));
    }
  });
