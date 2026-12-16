import { notFound } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';
import { z } from 'zod';

import { receiptApiBasePaths } from '@/features/inventory-receipts/constants/receipt-api-base-paths';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import type { InventoryReceiptDetail } from '@/lib/types/inventory-receipt.type';
import { ReceiptStockKind } from '@/lib/types/inventory-receipt.type';

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveGetInventoryReceiptErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'inventory_document.error.not_found':
      return 'Không tìm thấy phiếu nhập kho.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền xem phiếu nhập kho này.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const getInventoryReceipt = createServerFn({ method: 'GET' })
  .validator(
    z.object({
      receiptId: z.uuid(),
      stockKind: z.enum(ReceiptStockKind),
    }),
  )
  .handler(async ({ data }): Promise<InventoryReceiptDetail> => {
    try {
      const response = await http.get<InventoryReceiptDetail>(
        `${receiptApiBasePaths[data.stockKind]}/${data.receiptId}`,
      );

      return response.data;
    } catch (error) {
      logHttpError(error, 'getInventoryReceipt');

      if (axios.isAxiosError(error) && error.response?.status === 404) {
        throw notFound();
      }

      throw new Error(resolveGetInventoryReceiptErrorMessage(error));
    }
  });
