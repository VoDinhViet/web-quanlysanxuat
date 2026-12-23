import { notFound } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import type { OutboundOrderDetail } from '@/lib/types/outbound-order.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetOutboundOrderErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'outbound_order.error.not_found':
      return 'Không tìm thấy phiếu giao hàng.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xem phiếu giao hàng này.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

function resolveBlockedReason(blockedReason: string | null): string | null {
  switch (blockedReason) {
    case null:
      return null;
    case 'outbound_order.error.oqc_not_completed':
      return 'có Job chưa qua kiểm tra chất lượng (OQC)';
    case 'outbound_order.error.order_not_approved':
      return 'có dòng thuộc đơn hàng chưa duyệt hoặc đã huỷ';
    case 'outbound_order.error.quantity_exceeds_ordered':
      return 'có dòng giao vượt số còn phải giao của đơn';
    case 'outbound_order.error.quantity_exceeds_deliverable':
      return 'có dòng vượt tồn kho có thể giao';
    default:
      return 'phiếu chưa đủ điều kiện';
  }
}

export const getOutboundOrder = createServerFn({ method: 'GET' })
  .validator(z.object({ outboundOrderId: z.uuid() }))
  .handler(async ({ data }): Promise<OutboundOrderDetail> => {
    try {
      const response = await http.get<OutboundOrderDetail>(
        `/api/outbound-orders/${data.outboundOrderId}`,
      );

      return {
        ...response.data,
        blockedReason: resolveBlockedReason(response.data.blockedReason),
      };
    } catch (error) {
      logHttpError(error, 'getOutboundOrder');

      if (axios.isAxiosError(error) && error.response?.status === 404) {
        throw notFound();
      }

      throw new Error(resolveGetOutboundOrderErrorMessage(error));
    }
  });
