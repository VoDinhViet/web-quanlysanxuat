import { createServerFn } from '@tanstack/react-start';

import { iqcSearchSchema } from '@/features/iqc/schemas/iqc-search.schema';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';
const defaultExportFilename = 'iqc.xlsx';

function resolveExportIqcErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xuất Excel danh sách IQC.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

const exportIqcParamsSchema = iqcSearchSchema.pick({
  q: true,
  supplierId: true,
  result: true,
  status: true,
});

export type ExportIqcResult = { base64: string; filename: string };

export const exportIqc = createServerFn({ method: 'GET' })
  .validator(exportIqcParamsSchema)
  .handler(async ({ data }): Promise<ExportIqcResult> => {
    try {
      const response = await http.get<ArrayBuffer>('/api/iqc/export', {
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
      logHttpError(error, 'exportIqc');

      throw new Error(resolveExportIqcErrorMessage(error));
    }
  });
