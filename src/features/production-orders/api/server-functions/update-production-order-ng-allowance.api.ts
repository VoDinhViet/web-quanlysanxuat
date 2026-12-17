import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';

import { updateProductionOrderNgAllowanceSchema } from '@/features/production-orders/schemas/update-production-order-ng-allowance.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveUpdateNgAllowanceErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'production_order.error.not_found':
      return 'Không tìm thấy lệnh sản xuất.';
    case 'production_order.error.invalid_ng_allowance':
      return 'Chỉ nhập mức NG theo % hoặc theo số lượng, không nhập cả hai.';
    case 'production_order.error.completed':
      return 'Lệnh sản xuất đã hoàn thành, không sửa được mức NG cho phép.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền sửa lệnh sản xuất này.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

// Wire mapping lives in the validator: the form edits (mode, value), the backend takes
// (percent, quantity) with null meaning "not set".
export const updateProductionOrderNgAllowance = createServerFn({
  method: 'POST',
})
  .validator(
    updateProductionOrderNgAllowanceSchema.transform(
      ({ productionOrderId, mode, value }) => ({
        productionOrderId,
        percent: mode === 'PERCENT' ? (value ?? null) : null,
        quantity: mode === 'QUANTITY' ? (value ?? null) : null,
      }),
    ),
  )
  .handler(async ({ data }): Promise<void> => {
    try {
      const { productionOrderId, ...body } = data;
      await http.patch(
        `/api/production-orders/${productionOrderId}/ng-allowance`,
        body,
      );
    } catch (error) {
      logHttpError(error, 'updateProductionOrderNgAllowance');

      throw new Error(resolveUpdateNgAllowanceErrorMessage(error));
    }
  });
