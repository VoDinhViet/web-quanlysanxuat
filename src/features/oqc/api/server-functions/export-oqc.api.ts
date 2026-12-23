import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';

import { oqcSearchSchema } from '@/features/oqc/schemas/oqc-search.schema';
import { getErrorCodeFromArrayBuffer } from '@/lib/export';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';
const defaultExportFilename = 'oqc.xlsx';

function resolveExportOqcErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (getErrorCodeFromArrayBuffer(error)) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xuất Excel danh sách OQC.';
    case 'export.error.too_many_rows':
      return 'Danh sách có quá 10.000 dòng. Vui lòng thu hẹp bộ lọc rồi xuất lại.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

const exportOqcParamsSchema = oqcSearchSchema.pick({
  q: true,
  itemId: true,
  result: true,
  status: true,
  disposition: true,
  startDate: true,
  endDate: true,
});

export type ExportOqcResult = { base64: string; filename: string };

export const exportOqc = createServerFn({ method: 'GET' })
  .validator(exportOqcParamsSchema)
  .handler(async ({ data }): Promise<ExportOqcResult> => {
    try {
      const response = await http.get<ArrayBuffer>('/api/oqc/export', {
        params: data,
        responseType: 'arraybuffer',
      });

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
      logHttpError(error, 'exportOqc');

      throw new Error(resolveExportOqcErrorMessage(error));
    }
  });
