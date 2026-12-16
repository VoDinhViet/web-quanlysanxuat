import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import type { InventoryReceiptItem } from '@/lib/types/inventory-receipt.type';
import type { PaginatedResponse } from '@/lib/types/pagination.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetFinishedGoodsReceiptItemsErrorMessage(
  error: unknown,
): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'inventory_document.error.not_found':
      return 'Không tìm thấy phiếu nhập kho thành phẩm.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xem các dòng của phiếu nhập kho thành phẩm.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

const finishedGoodsReceiptItemsSchema = z.object({
  receiptId: z.uuid(),
  page: z.number().int().min(1),
  limit: z.number().int().min(1),
});

export const getFinishedGoodsReceiptItems = createServerFn({ method: 'GET' })
  .validator(finishedGoodsReceiptItemsSchema)
  .handler(
    async ({ data }): Promise<PaginatedResponse<InventoryReceiptItem>> => {
      const { receiptId, ...params } = data;

      try {
        const response = await http.get<
          PaginatedResponse<InventoryReceiptItem>
        >(`/api/finished-goods-receipts/${receiptId}/items`, { params });

        return response.data;
      } catch (error) {
        logHttpError(error, 'getFinishedGoodsReceiptItems');

        throw new Error(resolveGetFinishedGoodsReceiptItemsErrorMessage(error));
      }
    },
  );
