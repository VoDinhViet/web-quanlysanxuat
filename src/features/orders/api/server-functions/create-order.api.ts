import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';

import { createOrderSchema } from '@/features/orders/schemas/create-order.schema';
import { resolveApiFileIds } from '@/lib/file-field.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import type { OrderDetail } from '@/lib/types/order.type';

// Every field is already wire-ready by the time this runs — string->number
// mapping happens field-by-field on createOrderSchema/orderItemFormFields, and
// the two UI-only item fields are already dropped by orderItemFormSchema's own
// transform (order-item-form.schema.ts). All that's left is collapsing files
// into fileIds — kept here, not on the schema, matching every other
// feature's file-field handling (see "Server functions" in architecture.md).
const createOrderPayloadSchema = createOrderSchema.transform(
  ({ files, ...rest }) => ({
    ...rest,
    fileIds: resolveApiFileIds(files),
  }),
);

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveCreateOrderErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'order.error.code_exists':
      return 'Mã đơn hàng đã tồn tại.';
    case 'order.error.customer_not_found':
      return 'Khách hàng không tồn tại.';
    case 'order.error.staff_not_found':
      return 'Nhân viên kinh doanh không tồn tại.';
    case 'order.error.item_not_found':
      return 'Một sản phẩm trong đơn hàng không tồn tại.';
    case 'order.error.discount_exceeds_subtotal':
      return 'Chiết khấu không được lớn hơn tạm tính của đơn hàng.';
    case 'file.error.not_found':
      return 'Tài liệu đính kèm không còn tồn tại. Vui lòng tải lên lại.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền thực hiện thao tác này.';
    case 'common.error.date_before_start':
      return 'Ngày giao hàng không được trước ngày đặt hàng.';
    case 'order.error.item_not_finished_good':
      return 'Đơn hàng chỉ nhận thành phẩm. Vui lòng bỏ vật tư khỏi các dòng.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const createOrder = createServerFn({ method: 'POST' })
  .validator(createOrderPayloadSchema)
  .handler(async ({ data }): Promise<OrderDetail> => {
    try {
      const response = await http.post<OrderDetail>('/api/orders', data);

      return response.data;
    } catch (error) {
      logHttpError(error, 'createOrder');

      throw new Error(resolveCreateOrderErrorMessage(error));
    }
  });
