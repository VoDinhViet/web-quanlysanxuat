import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import type { ReceivablePurchaseOrderDetail } from '@/lib/types/purchase-order.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetReceivablePurchaseOrderErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'purchase_order.error.not_found':
      return 'Không tìm thấy đơn đặt hàng NCC.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xem đơn đặt hàng NCC này.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getReceivablePurchaseOrder = createServerFn({ method: 'GET' })
  .validator(z.object({ purchaseOrderId: z.uuid() }))
  .handler(async ({ data }): Promise<ReceivablePurchaseOrderDetail> => {
    try {
      const response = await http.get<ReceivablePurchaseOrderDetail>(
        `/api/inventory-receipts/receivable-purchase-orders/${data.purchaseOrderId}`,
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getReceivablePurchaseOrder');

      throw new Error(resolveGetReceivablePurchaseOrderErrorMessage(error));
    }
  });
