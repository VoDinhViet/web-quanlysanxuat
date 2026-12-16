import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';

import { inventoryProductsSearchSchema } from '@/features/inventory-products/schemas/inventory-products-search.schema';
import {
  arrayBufferToBase64,
  getErrorCodeFromArrayBuffer,
  getFilenameFromContentDisposition,
} from '@/lib/export';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import { toEndOfDayUtcIso } from '@/lib/time';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveExportInventoryProductsErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (getErrorCodeFromArrayBuffer(error)) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xuất Excel danh sách tồn kho thành phẩm.';
    case 'export.error.too_many_rows':
      return 'Danh sách có quá 10.000 dòng. Vui lòng thu hẹp bộ lọc rồi xuất lại.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

// `asOfDate` is sent as the end of the Vietnam day, like `getProductInventory`.
const exportInventoryProductsParamsSchema = inventoryProductsSearchSchema
  .pick({ q: true, asOfDate: true })
  .transform(({ asOfDate, ...rest }) => ({
    ...rest,
    asOfDate: asOfDate ? toEndOfDayUtcIso(asOfDate) : undefined,
  }));

export type ExportInventoryProductsResult = {
  base64: string;
  filename: string;
};

export const exportInventoryProducts = createServerFn({ method: 'GET' })
  .validator(exportInventoryProductsParamsSchema)
  .handler(async ({ data }): Promise<ExportInventoryProductsResult> => {
    try {
      const response = await http.get<ArrayBuffer>(
        '/api/inventory-products/export',
        { params: data, responseType: 'arraybuffer' },
      );

      return {
        base64: arrayBufferToBase64(response.data),
        filename: getFilenameFromContentDisposition(
          response.headers['content-disposition'] as string | undefined,
          'inventory-products.xlsx',
        ),
      };
    } catch (error) {
      logHttpError(error, 'exportInventoryProducts');

      throw new Error(resolveExportInventoryProductsErrorMessage(error));
    }
  });
