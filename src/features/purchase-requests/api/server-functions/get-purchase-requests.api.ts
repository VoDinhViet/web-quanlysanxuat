import { createServerFn } from '@tanstack/react-start';

import { purchaseRequestsSearchSchema } from '@/features/purchase-requests/schemas/purchase-requests-search.schema';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import type { PaginatedResponse } from '@/lib/types/pagination.type';
import type { PurchaseRequest } from '@/lib/types/purchase-request.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetPurchaseRequestsErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xem danh sách đề xuất mua hàng.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getPurchaseRequests = createServerFn({ method: 'GET' })
  .validator(purchaseRequestsSearchSchema)
  .handler(async ({ data }): Promise<PaginatedResponse<PurchaseRequest>> => {
    try {
      const response = await http.get<PaginatedResponse<PurchaseRequest>>(
        '/api/purchase-requests',
        { params: data },
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getPurchaseRequests');

      throw new Error(resolveGetPurchaseRequestsErrorMessage(error));
    }
  });
