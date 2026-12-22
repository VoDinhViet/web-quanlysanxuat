import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import type { PaginatedResponse } from '@/lib/types/pagination.type';
import type { BillableReceipt } from '@/lib/types/payment-request.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetBillableReceiptsErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xem hàng chờ đề nghị thanh toán.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getBillableReceipts = createServerFn({ method: 'GET' })
  .validator(
    z.object({
      page: z.number().int().min(1),
      limit: z.number().int().min(1),
      q: z.string().optional(),
    }),
  )
  .handler(async ({ data }): Promise<PaginatedResponse<BillableReceipt>> => {
    try {
      const response = await http.get<PaginatedResponse<BillableReceipt>>(
        '/api/payment-requests/billable-receipts',
        {
          params: data,
        },
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getBillableReceipts');

      throw new Error(resolveGetBillableReceiptsErrorMessage(error));
    }
  });
