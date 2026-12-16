import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';

import { suppliersSearchSchema } from '@/features/suppliers/schemas/suppliers-search.schema';
import {
  arrayBufferToBase64,
  getErrorCodeFromArrayBuffer,
  getFilenameFromContentDisposition,
} from '@/lib/export';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';
const defaultExportFilename = 'suppliers.xlsx';

function resolveExportSuppliersErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (getErrorCodeFromArrayBuffer(error)) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xuất Excel danh sách nhà cung cấp.';
    case 'export.error.too_many_rows':
      return 'Danh sách có quá 10.000 dòng. Vui lòng thu hẹp bộ lọc rồi xuất lại.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

const exportSuppliersParamsSchema = suppliersSearchSchema.pick({
  q: true,
  status: true,
  supplierGroupId: true,
  countryId: true,
});

export type ExportSuppliersResult = { base64: string; filename: string };

// `responseType: "arraybuffer"` vì server function chạy Node, không có Blob của DOM — decode
// base64 thành Blob ở client qua `downloadBase64File`. Filename đọc từ `Content-Disposition`.
export const exportSuppliers = createServerFn({ method: 'GET' })
  .validator(exportSuppliersParamsSchema)
  .handler(async ({ data }): Promise<ExportSuppliersResult> => {
    try {
      const response = await http.get<ArrayBuffer>('/api/suppliers/export', {
        params: data,
        responseType: 'arraybuffer',
      });

      const filename = getFilenameFromContentDisposition(
        response.headers['content-disposition'] as string | undefined,
        defaultExportFilename,
      );

      return {
        base64: arrayBufferToBase64(response.data),
        filename,
      };
    } catch (error) {
      logHttpError(error, 'exportSuppliers');

      throw new Error(resolveExportSuppliersErrorMessage(error));
    }
  });
