import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';

import { inventoryReceiptsSearchSchema } from '@/features/inventory-receipts/schemas/inventory-receipts-search.schema';
import {
  arrayBufferToBase64,
  getErrorCodeFromArrayBuffer,
  getFilenameFromContentDisposition,
} from '@/lib/export';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';
const defaultExportFilename = 'inventory-receipts.xlsx';

function resolveExportInventoryReceiptsErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (getErrorCodeFromArrayBuffer(error)) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xuất Excel danh sách phiếu nhập kho vật tư.';
    case 'export.error.too_many_rows':
      return 'Danh sách có quá 10.000 dòng. Vui lòng thu hẹp bộ lọc rồi xuất lại.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

const exportInventoryReceiptsParamsSchema = inventoryReceiptsSearchSchema.pick({
  q: true,
  receiptType: true,
  status: true,
  supplierId: true,
  productionOrderId: true,
  purchaseOrderId: true,
  startDate: true,
  endDate: true,
});

export type ExportInventoryReceiptsResult = {
  base64: string;
  filename: string;
};

// `responseType: "arraybuffer"` vì server function chạy Node, không có Blob của DOM — decode
// base64 thành Blob ở client qua `downloadBase64File`. Filename đọc từ `Content-Disposition`.
export const exportInventoryReceipts = createServerFn({ method: 'GET' })
  .validator(exportInventoryReceiptsParamsSchema)
  .handler(async ({ data }): Promise<ExportInventoryReceiptsResult> => {
    try {
      const response = await http.get<ArrayBuffer>(
        '/api/inventory-receipts/export',
        {
          params: data,
          responseType: 'arraybuffer',
        },
      );

      const filename = getFilenameFromContentDisposition(
        response.headers['content-disposition'] as string | undefined,
        defaultExportFilename,
      );

      return {
        base64: arrayBufferToBase64(response.data),
        filename,
      };
    } catch (error) {
      logHttpError(error, 'exportInventoryReceipts');

      throw new Error(resolveExportInventoryReceiptsErrorMessage(error));
    }
  });
