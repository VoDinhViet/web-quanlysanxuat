import { createServerFn } from '@tanstack/react-start';

import { outboundOrderStatsSearchSchema } from '@/features/outbound-orders/schemas/outbound-order-stats-search.schema';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import type { OutboundOrderStats } from '@/lib/types/outbound-order.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetOutboundOrderStatsErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xem thống kê phiếu giao hàng.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getOutboundOrderStats = createServerFn({ method: 'GET' })
  .validator(outboundOrderStatsSearchSchema)
  .handler(async ({ data }): Promise<OutboundOrderStats> => {
    try {
      const response = await http.get<OutboundOrderStats>(
        '/api/outbound-orders/stats',
        { params: data },
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getOutboundOrderStats');

      throw new Error(resolveGetOutboundOrderStatsErrorMessage(error));
    }
  });
