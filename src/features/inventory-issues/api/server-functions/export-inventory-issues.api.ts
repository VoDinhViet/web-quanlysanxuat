import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';

import { inventoryIssuesSearchSchema } from '@/features/inventory-issues/schemas/inventory-issues-search.schema';
import {
  arrayBufferToBase64,
  getErrorCodeFromArrayBuffer,
  getFilenameFromContentDisposition,
} from '@/lib/export';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import { InventoryIssueType } from '@/lib/types/inventory-issue.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';
const defaultExportFilename = 'inventory-issues.xlsx';

function resolveExportInventoryIssuesErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (getErrorCodeFromArrayBuffer(error)) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xuất Excel danh sách phiếu xuất kho.';
    case 'export.error.too_many_rows':
      return 'Danh sách có quá 10.000 dòng. Vui lòng thu hẹp bộ lọc rồi xuất lại.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

// Hai danh sách dùng chung một endpoint: trang vật tư ghim `excludeIssueType: SALES`, trang thành phẩm
// ghim `issueType: SALES` (giống `getInventoryIssues`).
const exportInventoryIssuesParamsSchema = inventoryIssuesSearchSchema
  .pick({
    q: true,
    issueType: true,
    status: true,
    productionOrderId: true,
    productionJobId: true,
    departmentId: true,
    startDate: true,
    endDate: true,
  })
  .extend({ excludeIssueType: z.enum(InventoryIssueType).optional() });

export type ExportInventoryIssuesParams = z.input<
  typeof exportInventoryIssuesParamsSchema
>;

export type ExportInventoryIssuesResult = { base64: string; filename: string };

// `responseType: "arraybuffer"` vì server function chạy Node, không có Blob của DOM — decode
// base64 thành Blob ở client qua `downloadBase64File`. Filename đọc từ `Content-Disposition`.
export const exportInventoryIssues = createServerFn({ method: 'GET' })
  .validator(exportInventoryIssuesParamsSchema)
  .handler(async ({ data }): Promise<ExportInventoryIssuesResult> => {
    try {
      const response = await http.get<ArrayBuffer>(
        '/api/inventory-issues/export',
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
      logHttpError(error, 'exportInventoryIssues');

      throw new Error(resolveExportInventoryIssuesErrorMessage(error));
    }
  });
