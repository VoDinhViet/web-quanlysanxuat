import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import type { PaginatedResponse } from '@/lib/types/pagination.type';
import type { ProductionOrderLog } from '@/lib/types/production-order.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetProductionOrderLogsErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'production_order.error.not_found':
      return 'Không tìm thấy lệnh sản xuất.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xem lịch sử lệnh sản xuất.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

// No filters beyond pagination — GetProductionOrderLogsReqDto is bare PageOptionsDto.
export const getProductionOrderLogs = createServerFn({ method: 'GET' })
  .validator(
    z.object({
      productionOrderId: z.uuid(),
      page: z.number().int().min(1),
      limit: z.number().int().min(1),
    }),
  )
  .handler(async ({ data }): Promise<PaginatedResponse<ProductionOrderLog>> => {
    try {
      const { productionOrderId, page, limit } = data;
      const response = await http.get<PaginatedResponse<ProductionOrderLog>>(
        `/api/production-orders/${productionOrderId}/logs`,
        { params: { page, limit } },
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getProductionOrderLogs');

      throw new Error(resolveGetProductionOrderLogsErrorMessage(error));
    }
  });
