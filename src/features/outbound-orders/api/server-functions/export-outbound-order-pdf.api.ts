import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import {
  arrayBufferToBase64,
  getFilenameFromContentDisposition,
} from '@/lib/export';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';
const defaultExportFilename = 'phieu-giao-hang.pdf';

function resolveExportOutboundOrderPdfErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'outbound_order.error.not_found':
      return 'Không tìm thấy phiếu giao hàng.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xuất phiếu giao hàng.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export type ExportOutboundOrderPdfResult = {
  base64: string;
  filename: string;
};

export const exportOutboundOrderPdf = createServerFn({ method: 'GET' })
  .validator(z.object({ outboundOrderId: z.uuid() }))
  .handler(async ({ data }): Promise<ExportOutboundOrderPdfResult> => {
    try {
      const response = await http.get<ArrayBuffer>(
        `/api/outbound-orders/${data.outboundOrderId}/export-pdf`,
        { responseType: 'arraybuffer' },
      );

      const disposition = response.headers['content-disposition'] as
        | string
        | undefined;

      return {
        base64: arrayBufferToBase64(response.data),
        filename: getFilenameFromContentDisposition(
          disposition,
          defaultExportFilename,
        ),
      };
    } catch (error) {
      logHttpError(error, 'exportOutboundOrderPdf');

      throw new Error(resolveExportOutboundOrderPdfErrorMessage(error));
    }
  });
