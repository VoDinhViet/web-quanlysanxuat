import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import { Currency } from '@/lib/types/order.type';
import { PaymentTerm } from '@/lib/types/payment-term.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveUpdatePurchaseOrderErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'purchase_order.error.not_found':
      return 'Không tìm thấy đơn đặt hàng NCC.';
    case 'purchase_order.error.invalid_status_transition':
      return 'Đơn đặt hàng NCC đã đổi trạng thái. Vui lòng tải lại trang.';
    case 'purchase_order.error.assigned_user_not_found':
      return 'Không tìm thấy người phụ trách.';
    case 'purchase_order.error.exchange_rate_required':
      return 'Vui lòng nhập tỷ giá cho đơn bằng USD.';
    case 'purchase_order.error.currency_locked_by_advance':
      return 'Đơn đã ghi tạm ứng nên không đổi được tiền tệ và tỷ giá. Hãy đưa tạm ứng về 0 trước.';
    case 'common.error.date_in_past':
      return 'Hạn giao dự kiến không được ở quá khứ.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

// Header fields editable on the PO, all only while DRAFT — see PurchaseOrderDetailHeader.tsx's
// field components. `expectedDate` can't be cleared back to `null` (backend keeps it
// non-nullable-optional); the other 2 accept explicit `null` to clear (backend's
// `if (value)` guard skips validation on falsy, including `null`, and clears the column).
export const updatePurchaseOrder = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      purchaseOrderId: z.uuid(),
      expectedDate: z
        .string()
        .min(1, 'Vui lòng chọn ngày giao dự kiến')
        .optional(),
      assignedUserId: z.uuid().nullable().optional(),
      paymentTerm: z.enum(PaymentTerm).nullable().optional(),
      note: z.string().trim().max(1000).nullable().optional(),
      currency: z.enum(Currency).optional(),
      exchangeRate: z.number().positive().optional(),
      otherCost: z.number().min(0).optional(),
      otherCostNote: z.string().trim().max(255).nullable().optional(),
    }),
  )
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.patch(`/api/purchase-orders/${data.purchaseOrderId}`, {
        expectedDate: data.expectedDate,
        assignedUserId: data.assignedUserId,
        paymentTerm: data.paymentTerm,
        note: data.note,
        currency: data.currency,
        exchangeRate: data.exchangeRate,
        otherCost: data.otherCost,
        otherCostNote: data.otherCostNote,
      });
    } catch (error) {
      logHttpError(error, 'updatePurchaseOrder');

      throw new Error(resolveUpdatePurchaseOrderErrorMessage(error));
    }
  });
