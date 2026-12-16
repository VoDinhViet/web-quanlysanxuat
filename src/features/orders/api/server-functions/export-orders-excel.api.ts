import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';

import { getErrorCodeFromArrayBuffer } from '@/lib/export';
import { http, logHttpError } from '@/lib/http';
import { OrderStatus } from '@/lib/types/order.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';
const defaultExportFilename = 'danh-sach-don-hang.xlsx';

function resolveExportOrdersErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (getErrorCodeFromArrayBuffer(error)) {
    case 'order.error.export_too_many':
      return 'Quá nhiều dòng hàng để xuất Excel (tối đa 10.000 dòng). Hãy thu hẹp bộ lọc rồi thử lại.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xuất Excel danh sách đơn hàng.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

// `orderIds` exports the ticked orders; without it the backend exports every order matching the
// list filters.
const exportOrdersExcelParamsSchema = z.object({
  orderIds: z.array(z.uuid()).min(1).optional(),
  q: z.string().trim().min(1).optional(),
  status: z.enum(OrderStatus).optional(),
  assignedUserId: z.string().trim().min(1).optional(),
  startDate: z.iso.date().optional(),
  endDate: z.iso.date().optional(),
});

export type ExportOrdersExcelResult = {
  base64: string;
  filename: string;
};

export const exportOrdersExcel = createServerFn({ method: 'GET' })
  .validator(exportOrdersExcelParamsSchema)
  .handler(async ({ data }): Promise<ExportOrdersExcelResult> => {
    try {
      const response = await http.get<ArrayBuffer>('/api/orders/export-excel', {
        params: { ...data, orderIds: data.orderIds?.join(',') },
        responseType: 'arraybuffer',
      });

      const disposition = response.headers['content-disposition'] as
        | string
        | undefined;
      const filename =
        /filename="?([^"]+)"?/.exec(disposition ?? '')?.[1] ??
        defaultExportFilename;

      return {
        base64: Buffer.from(response.data).toString('base64'),
        filename,
      };
    } catch (error) {
      logHttpError(error, 'exportOrdersExcel');

      throw new Error(resolveExportOrdersErrorMessage(error));
    }
  });
