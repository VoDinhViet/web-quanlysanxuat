import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';
import {
  arrayBufferToBase64,
  getFilenameFromContentDisposition,
} from '@/lib/export';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';
const defaultExportFilename = 'de-nghi-thanh-toan.pdf';

function resolveExportPaymentRequestPdfErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'payment_request.error.not_found':
      return 'Không tìm thấy yêu cầu thanh toán.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xuất đề nghị thanh toán.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export type ExportPaymentRequestPdfResult = {
  base64: string;
  filename: string;
};

export const exportPaymentRequestPdf = createServerFn({ method: 'GET' })
  .validator(z.object({ paymentRequestId: z.uuid() }))
  .handler(async ({ data }): Promise<ExportPaymentRequestPdfResult> => {
    try {
      const response = await http.get<ArrayBuffer>(
        `/api/payment-requests/${data.paymentRequestId}/export-pdf`,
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
      logHttpError(error, 'exportPaymentRequestPdf');

      throw new Error(resolveExportPaymentRequestPdfErrorMessage(error));
    }
  });
