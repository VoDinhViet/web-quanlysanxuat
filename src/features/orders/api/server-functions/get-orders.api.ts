import { createServerFn } from '@tanstack/react-start';

import { ordersSearchSchema } from '@/features/orders/schemas/orders-search.schema';
import { getApiErrorCode, http, logHttpError } from '@/lib/http';
import type { Order, OrderStatus } from '@/lib/types/order.type';
import type { PaginatedResponse, SortOrder } from '@/lib/types/pagination.type';

type OrdersQueryParams = {
  page: number;
  limit: number;
  q?: string;
  status?: OrderStatus;
  assignedUserId?: string;
  itemId?: string;
  startDate?: string;
  endDate?: string;
  order?: SortOrder;
};

const getOrdersParamsSchema = ordersSearchSchema.transform(
  ({ q, orderDateFrom, orderDateTo, ...rest }): OrdersQueryParams => ({
    ...rest,
    q: q || undefined,
    startDate: orderDateFrom,
    endDate: orderDateTo,
  }),
);

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetOrdersErrorMessage(error: unknown): string {
  switch (getApiErrorCode(error)) {
    case 'order.error.invalid_date_range':
      return 'Khoảng ngày đặt hàng không hợp lệ.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xem danh sách đơn hàng.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getOrders = createServerFn({ method: 'GET' })
  .validator(getOrdersParamsSchema)
  .handler(async ({ data }): Promise<PaginatedResponse<Order>> => {
    try {
      const response = await http.get<PaginatedResponse<Order>>('/api/orders', {
        params: data,
      });

      return response.data;
    } catch (error) {
      logHttpError(error, 'getOrders');

      throw new Error(resolveGetOrdersErrorMessage(error));
    }
  });
