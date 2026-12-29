import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';

import { receiptApiBasePaths } from '@/features/inventory-receipts/constants/receipt-api-base-paths';
import { inventoryReceiptsSearchSchema } from '@/features/inventory-receipts/schemas/inventory-receipts-search.schema';
import {
  arrayBufferToBase64,
  getErrorCodeFromArrayBuffer,
  getFilenameFromContentDisposition,
} from '@/lib/export';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import { ReceiptStockKind } from '@/lib/types/inventory-receipt.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';
const defaultExportFilename = 'inventory-receipts.xlsx';

function resolveExportInventoryReceiptsErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (getErrorCodeFromArrayBuffer(error)) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xuất Excel danh sách phiếu nhập kho.';
    case 'export.error.too_many_rows':
      return 'Danh sách có quá 10.000 dòng. Vui lòng thu hẹp bộ lọc rồi xuất lại.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

const exportInventoryReceiptsParamsSchema = inventoryReceiptsSearchSchema
  .pick({
    q: true,
    receiptType: true,
    status: true,
    billingStatus: true,
    supplierId: true,
    productionOrderId: true,
    purchaseOrderId: true,
    startDate: true,
    endDate: true,
  })
  .extend({ stockKind: z.enum(ReceiptStockKind) });

export type ExportInventoryReceiptsResult = {
  base64: string;
  filename: string;
};

export const exportInventoryReceipts = createServerFn({ method: 'GET' })
  .validator(exportInventoryReceiptsParamsSchema)
  .handler(async ({ data }): Promise<ExportInventoryReceiptsResult> => {
    const { stockKind, ...params } = data;

    try {
      const response = await http.get<ArrayBuffer>(
        `${receiptApiBasePaths[stockKind]}/export`,
        {
          params,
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
