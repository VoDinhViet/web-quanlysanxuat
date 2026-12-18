import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveCancelInventoryIssueErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'inventory_document.error.not_found':
      return 'Không tìm thấy phiếu xuất kho.';
    case 'inventory_document.error.invalid_status_transition':
      return 'Phiếu đã được xuất kho trước đó hoặc đã bị hủy.';
    case 'outbound_order.error.not_deliverable':
      return 'Phiếu giao hàng liên quan đã đổi trạng thái. Vui lòng tải lại trang.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền hủy phiếu này (phiếu sinh từ giao hàng cần thêm quyền sửa phiếu giao hàng).';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const cancelInventoryIssue = createServerFn({ method: 'POST' })
  .validator(z.object({ issueId: z.uuid() }))
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.post(`/api/inventory-issues/${data.issueId}/cancel`);
    } catch (error) {
      logHttpError(error, 'cancelInventoryIssue');

      throw new Error(resolveCancelInventoryIssueErrorMessage(error));
    }
  });
