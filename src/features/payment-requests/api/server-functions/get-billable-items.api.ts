import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import type { BillableItems } from '@/lib/types/payment-request.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetBillableItemsErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xem hàng chờ đề nghị thanh toán.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getBillableItems = createServerFn({ method: 'GET' })
  .validator(z.object({ supplierId: z.uuid() }))
  .handler(async ({ data }): Promise<BillableItems> => {
    try {
      const response = await http.get<BillableItems>(
        '/api/payment-requests/billable-items',
        { params: data },
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getBillableItems');

      throw new Error(resolveGetBillableItemsErrorMessage(error));
    }
  });
