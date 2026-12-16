import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';

import { fileFieldSchema, resolveApiFileIds } from '@/lib/file-field.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolvePostInventoryIssueErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'inventory_document.error.not_found':
      return 'Không tìm thấy phiếu xuất kho.';
    case 'inventory_document.error.invalid_status_transition':
      return 'Phiếu không ở trạng thái phù hợp để xuất kho.';
    case 'inventory_document.error.insufficient_stock':
      return 'Tồn kho không đủ để xuất.';
    case 'outbound_order.error.not_deliverable':
      return 'Phiếu giao hàng liên quan đã đổi trạng thái. Vui lòng tải lại trang.';
    case 'inventory_issue.error.iqc_pending':
      return 'Còn vật tư chưa hoàn tất kiểm tra chất lượng (IQC), chưa thể xuất kho.';
    case 'file.error.not_found':
      return 'Có file đính kèm không còn tồn tại. Vui lòng tải lại ảnh.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xuất kho phiếu này.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

// `note`/`files` are optional posting evidence; `files` goes over the wire as `fileIds`.
const postInventoryIssueParamsSchema = z
  .object({
    issueId: z.uuid(),
    note: z.string().trim().max(500).optional(),
    files: z.array(fileFieldSchema).default([]),
  })
  .transform(({ files, ...rest }) => ({
    ...rest,
    fileIds: resolveApiFileIds(files),
  }));

export const postInventoryIssue = createServerFn({ method: 'POST' })
  .validator(postInventoryIssueParamsSchema)
  .handler(async ({ data }): Promise<void> => {
    try {
      const { issueId, ...body } = data;
      await http.post(`/api/inventory-issues/${issueId}/post`, body);
    } catch (error) {
      logHttpError(error, 'postInventoryIssue');

      throw new Error(resolvePostInventoryIssueErrorMessage(error));
    }
  });
