import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';
import {
  arrayBufferToBase64,
  getErrorCodeFromArrayBuffer,
  getFilenameFromContentDisposition,
} from '@/lib/export';
import { http, logHttpError } from '@/lib/http';
import { OrderStatus } from '@/lib/types/order.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';
const defaultExportFilename = 'danh-sach-tong-hop-don-hang.pdf';

function resolveExportOrdersSummaryPdfErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (getErrorCodeFromArrayBuffer(error)) {
    case 'order.error.not_found':
      return 'Không tìm thấy đơn hàng đã chọn.';
    case 'purchase_order.error.pdf_render_failed':
      return 'Không tạo được file PDF biểu mẫu tổng hợp. Vui lòng thử lại.';
    case 'order.error.export_too_many':
      return 'Quá nhiều đơn hàng để xuất biểu mẫu (tối đa 1.000 đơn). Hãy thu hẹp bộ lọc rồi thử lại.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xuất biểu mẫu tổng hợp đơn hàng.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

// `orderIds` exports the ticked orders; without it the backend exports every order matching the
// list filters.
const exportOrdersSummaryPdfParamsSchema = z.object({
  orderIds: z.array(z.uuid()).min(1).optional(),
  q: z.string().trim().min(1).optional(),
  status: z.enum(OrderStatus).optional(),
  assignedUserId: z.string().trim().min(1).optional(),
  startDate: z.iso.date().optional(),
  endDate: z.iso.date().optional(),
});

export type ExportOrdersSummaryPdfResult = {
  base64: string;
  filename: string;
};

export const exportOrdersSummaryPdf = createServerFn({ method: 'GET' })
  .validator(exportOrdersSummaryPdfParamsSchema)
  .handler(async ({ data }): Promise<ExportOrdersSummaryPdfResult> => {
    try {
      const response = await http.get<ArrayBuffer>(
        '/api/orders/export-summary-pdf',
        {
          params: { ...data, orderIds: data.orderIds?.join(',') },
          responseType: 'arraybuffer',
        },
      );

      const disposition = response.headers['content-disposition'] as
        | string
        | undefined;
      const filename = getFilenameFromContentDisposition(
        disposition,
        defaultExportFilename,
      );

      return {
        base64: arrayBufferToBase64(response.data),
        filename,
      };
    } catch (error) {
      logHttpError(error, 'exportOrdersSummaryPdf');

      throw new Error(resolveExportOrdersSummaryPdfErrorMessage(error));
    }
  });
