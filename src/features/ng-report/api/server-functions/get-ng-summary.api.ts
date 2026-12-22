import { createServerFn } from '@tanstack/react-start';

import { ngReportSearchSchema } from '@/features/ng-report/schemas/ng-report-search.schema';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import type { NgSummary } from '@/lib/types/ng-summary.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetNgSummaryErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xem báo cáo hàng NG.';
    case 'export.error.too_many_rows':
      return 'Báo cáo có quá nhiều dòng. Hãy thu hẹp khoảng ngày hoặc thêm bộ lọc.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getNgSummary = createServerFn({ method: 'GET' })
  .validator(ngReportSearchSchema)
  .handler(async ({ data }): Promise<NgSummary> => {
    try {
      const response = await http.get<NgSummary>('/api/reports/ng-summary', {
        params: data,
      });

      return response.data;
    } catch (error) {
      logHttpError(error, 'getNgSummary');

      throw new Error(resolveGetNgSummaryErrorMessage(error));
    }
  });
