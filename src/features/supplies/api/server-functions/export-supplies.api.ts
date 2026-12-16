import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';

import { suppliesSearchSchema } from '@/features/supplies/schemas/supplies-search.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';
const defaultExportFilename = 'vat-tu.xlsx';

function resolveExportSuppliesErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xuất Excel danh sách vật tư.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

const exportSuppliesParamsSchema = suppliesSearchSchema.pick({
  q: true,
  status: true,
  customerId: true,
  itemCategoryId: true,
});

export type ExportSuppliesResult = { base64: string; filename: string };

// `type` không nằm trong schema này — cố định "SUPPLY" mỗi lần gọi, mirror get-supplies.api.ts.
// Filename đọc từ `Content-Disposition` backend trả sẵn, không tự sinh lại ở FE.
export const exportSupplies = createServerFn({ method: 'GET' })
  .validator(exportSuppliesParamsSchema)
  .handler(async ({ data }): Promise<ExportSuppliesResult> => {
    try {
      const response = await http.get<ArrayBuffer>('/api/items/export', {
        params: { ...data, type: 'SUPPLY' },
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
      logHttpError(error, 'exportSupplies');

      throw new Error(resolveExportSuppliesErrorMessage(error));
    }
  });
