import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import type { PaginatedResponse } from '@/lib/types/pagination.type';
import type { ProductionJob } from '@/lib/types/production-job.type';
import { ProductionJobStatus } from '@/lib/types/production-job.type';
import { optional } from '@/lib/zod-transforms';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

const getProductionJobOptionsSchema = z.object({
  q: optional(z.string().trim()),
  status: z.enum(ProductionJobStatus).optional(),
  statuses: z.array(z.enum(ProductionJobStatus)).optional(),
});

function resolveGetProductionJobOptionsErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền truy cập danh sách Job.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getProductionJobOptions = createServerFn({ method: 'GET' })
  .validator(getProductionJobOptionsSchema)
  .handler(async ({ data }): Promise<ProductionJob[]> => {
    try {
      const response = await http.get<PaginatedResponse<ProductionJob>>(
        '/api/production-jobs',
        {
          params: {
            q: data.q,
            status: data.status,
            statuses: data.statuses?.join(',') ?? undefined,
            limit: 100,
          },
        },
      );

      return response.data.data;
    } catch (error) {
      logHttpError(error, 'getProductionJobOptions');

      throw new Error(resolveGetProductionJobOptionsErrorMessage(error));
    }
  });
