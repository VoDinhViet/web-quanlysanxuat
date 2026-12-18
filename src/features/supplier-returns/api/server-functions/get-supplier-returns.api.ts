import { createServerFn } from '@tanstack/react-start';

import { supplierReturnsSearchSchema } from '@/features/supplier-returns/schemas/supplier-returns-search.schema';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import type { PaginatedResponse } from '@/lib/types/pagination.type';
import type { SupplierReturn } from '@/lib/types/supplier-return.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetSupplierReturnsErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xem danh sách phiếu trả NCC.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getSupplierReturns = createServerFn({ method: 'GET' })
  .validator(supplierReturnsSearchSchema)
  .handler(async ({ data }): Promise<PaginatedResponse<SupplierReturn>> => {
    try {
      const response = await http.get<PaginatedResponse<SupplierReturn>>(
        '/api/supplier-returns',
        { params: data },
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getSupplierReturns');

      throw new Error(resolveGetSupplierReturnsErrorMessage(error));
    }
  });
