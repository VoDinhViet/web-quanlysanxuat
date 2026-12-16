import { createServerFn } from '@tanstack/react-start';
import axios from 'axios';

import { createQuotationFormSchema } from '@/features/purchase-quotations/schemas/create-purchase-quotation.schema';
import { resolveApiFileIds } from '@/lib/file-field.schema';
import type { ApiErrorResponse } from '@/lib/http';
import { http, logHttpError } from '@/lib/http';
import { emptyToUndefined } from '@/lib/zod-transforms';

// Mirrors CreateQuotationReqDto exactly — one POST carries the whole item→allocations/suppliers
// tree. Chained onto the form's own schema (not a hand-written parallel one) so `data` inside
// `.handler()` is already wire-ready, same pattern as update-user.api.ts/create-supply.api.ts.
// unitPrice/leadTimeDays are already number|undefined coming out of the form's own schema; only
// quantityAdjustmentReason/note (still strings) go through emptyToUndefined — the backend only
// allows explicit `null` for the header-level `note` (never sent here — an empty header note is
// simply omitted), so every other optional field must OMIT its key instead, or the request 422s.
const createQuotationPayloadSchema = createQuotationFormSchema.transform(
  ({ items, note, exchangeRate }) => ({
    note: emptyToUndefined(note),
    exchangeRate,
    items: items.map((item) => ({
      itemId: item.itemId,
      allocations: item.allocations.map((allocation) => ({
        purchaseRequestItemId: allocation.purchaseRequestItemId,
        quantity: allocation.quantity,
        quantityAdjustmentReason: emptyToUndefined(
          allocation.quantityAdjustmentReason,
        ),
      })),
      suppliers: item.suppliers.map((supplier) => ({
        supplierId: supplier.supplierId,
        unitPrice: supplier.unitPrice,
        currency: supplier.currency,
        quotationUnit: emptyToUndefined(supplier.quotationUnit ?? ''),
        quotationQuantity: supplier.quotationQuantity,
        leadTimeDays: supplier.leadTimeDays,
        note: emptyToUndefined(supplier.note),
        fileIds: resolveApiFileIds(supplier.files),
      })),
    })),
  }),
);

const GENERIC_ERROR_MESSAGE = 'Đã có lỗi xảy ra. Vui lòng thử lại.';

function resolveCreatePurchaseQuotationErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  switch (error.response?.data.errorCode) {
    case 'supplier.error.not_found':
      return 'Nhà cung cấp không tồn tại.';
    case 'purchase_ledger.error.line_not_purchasable':
      return 'Có dòng vật tư đã hủy hoặc đề xuất chưa duyệt, không thể lập báo giá.';
    case 'purchase_quotation.error.duplicate_request_item':
      return 'Một dòng đề xuất bị gộp vào 2 vật tư khác nhau.';
    case 'purchase_quotation.error.duplicate_item_supplier':
      return 'Một NCC được khai 2 lần cho cùng một vật tư với giá khác nhau.';
    case 'purchase_quotation_item.error.allocation_item_mismatch':
      return 'Có dòng đề xuất không đúng mã vật tư của dòng báo giá.';
    case 'purchase_quotation_item.error.no_allocations':
      return 'Có vật tư chưa gắn dòng đề xuất nào.';
    case 'purchase_quotation_item.error.quantity_exceeded':
      return 'Số lượng báo giá vượt quá số lượng cần mua còn lại.';
    case 'purchase_quotation.error.quotation_unit_invalid':
      return 'Đơn vị báo giá và số lượng báo giá không hợp lệ. Vui lòng nhập cả hai hoặc để trống.';
    case 'file.error.not_found':
      return 'Tệp đính kèm báo giá không còn tồn tại. Vui lòng gỡ và tải lên lại.';
    case 'purchase_quotation.error.exchange_rate_required':
      return 'Vui lòng nhập tỷ giá cho giá báo bằng USD.';
    case 'auth.error.forbidden':
      return 'Bạn không có quyền tạo báo giá.';
    default:
      return GENERIC_ERROR_MESSAGE;
  }
}

export const createPurchaseQuotation = createServerFn({ method: 'POST' })
  .validator(createQuotationPayloadSchema)
  .handler(async ({ data }): Promise<void> => {
    try {
      await http.post('/api/purchase-quotations', data);
    } catch (error) {
      logHttpError(error, 'createPurchaseQuotation');

      throw new Error(resolveCreatePurchaseQuotationErrorMessage(error));
    }
  });
