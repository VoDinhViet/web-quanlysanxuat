import { createServerFn } from '@tanstack/react-start';

import { ngReportSearchSchema } from '@/features/ng-report/schemas/ng-report-search.schema';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';
const defaultExportFilename = 'bao-cao-ng.xlsx';

function resolveExportNgSummaryErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xuất Excel báo cáo hàng NG.';
    case 'export.error.too_many_rows':
      return 'Báo cáo có quá nhiều dòng. Hãy thu hẹp khoảng ngày hoặc thêm bộ lọc.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export type ExportNgSummaryResult = { base64: string; filename: string };

// `responseType: "arraybuffer"`: the server function runs on Node, so the bytes travel to the client
// as base64 and `downloadBase64File` rebuilds the Blob there. The filename comes from the backend's
// `Content-Disposition`.
export const exportNgSummary = createServerFn({ method: 'GET' })
  .validator(ngReportSearchSchema)
  .handler(async ({ data }): Promise<ExportNgSummaryResult> => {
    try {
      const response = await http.get<ArrayBuffer>(
        '/api/reports/ng-summary/export',
        { params: data, responseType: 'arraybuffer' },
      );

      const disposition = response.headers['content-disposition'] as
        | string
        | undefined;
      const filename =
        /filename="?([^"]+)"?/.exec(disposition ?? '')?.[1] ??
        defaultExportFilename;

      return {
        base64: Buffer.from(response.data).toString('base64'),
        filename,
      };
    } catch (error) {
      logHttpError(error, 'exportNgSummary');

      throw new Error(resolveExportNgSummaryErrorMessage(error));
    }
  });
