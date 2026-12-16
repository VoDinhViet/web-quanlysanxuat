import { z } from 'zod';

import {
  getReceiptDateRange,
  RECEIPT_DATE_OUT_OF_RANGE_MESSAGE,
} from '@/features/inventory-receipts/constants/receipt-date';

import { InventoryReceiptAssetType } from '@/lib/types/inventory-receipt.type';

// Bước ③ của wizard "Nhập kho từ PO" — một dòng cho mỗi dòng PO đã chọn ở bước ②. purchaseOrderCode/
// itemLabel/itemUnit/itemImage/itemOnHand/requestedQuantity/remainingQuantity là UI-only (hiển thị lại không
// cần fetch lần 2, cùng idiom inventory-receipt-item-form.schema.ts). Cố ý không có `unitPrice` —
// ảnh mẫu không cho sửa đơn giá ở luồng này; submit lấy thẳng unitPrice từ dòng PO gốc (xem
// CreateInventoryReceiptPurchaseForm.tsx's buildCreateInventoryReceiptPayload).
const inventoryReceiptPurchaseItemFields = {
  purchaseOrderItemId: z.string().trim().min(1),
  purchaseOrderCode: z.string(),
  itemId: z.string().trim().min(1),
  itemLabel: z.string(),
  itemUnit: z.string(),
  itemImage: z.object({ url: z.string() }).nullable(),
  itemOnHand: z.number(),
  requestedQuantity: z.number(),
  remainingQuantity: z.number().optional(),
  quantity: z
    .number('Số lượng nhận phải lớn hơn 0')
    .positive('Số lượng nhận phải lớn hơn 0')
    .optional()
    .pipe(z.number('Số lượng nhận phải lớn hơn 0')),
  // ĐVBG của dòng PO (null nếu báo theo đơn vị chính)
  quotationUnit: z.string().nullable().optional(),
  // Tổng SL theo ĐVBG ghi trên PO
  orderedQuotationQuantity: z.number().nullable().optional(),
  // SL thực tế theo ĐVBG do kho nhập lại lần này
  quotationQuantity: z
    .number('Số lượng báo giá phải lớn hơn 0')
    .positive('Số lượng báo giá phải lớn hơn 0')
    .optional(),
  note: z.string().trim().max(500, 'Ghi chú tối đa 500 ký tự'),
};

// SL nhận lần này không được vượt SL còn lại — cùng ràng buộc backend tự kiểm lại ở confirm
// (`ensureReceiptQuantitiesWithinOrdered`), chặn ngay ở form thay vì để round-trip lên server
// rồi báo lỗi.
export const inventoryReceiptPurchaseItemSchema = z
  .object(inventoryReceiptPurchaseItemFields)
  .refine(
    (item) => {
      const limit =
        item.remainingQuantity !== undefined && item.remainingQuantity > 0
          ? item.remainingQuantity
          : item.requestedQuantity;
      return item.quantity <= limit;
    },
    {
      message: 'SL nhận lần này không được lớn hơn SL còn lại cần nhận',
      path: ['quantity'],
    },
  );
export type InventoryReceiptPurchaseItemValue = z.input<
  typeof inventoryReceiptPurchaseItemSchema
>;

// Toàn bộ form 3 bước — `purchaseOrderIds` (bước ①, các PO cùng một NCC), `receiptDate` và
// `requiresIqc` (bước ③, dạng "no"/"yes" để khớp RadioPillField<TValue extends string>, đổi sang
// boolean thật khi build payload), `items` (bước ③). Cố ý không có supplierId/receiptType — wizard
// tự suy ra từ các PO đã chọn lúc submit (NCC chung của các PO, loại phiếu luôn PURCHASE). Ngày
// mặc định hôm nay do form đặt lúc dựng, không ghi ở đây vì module sống lâu hơn một ngày.
export const createInventoryReceiptPurchaseFormSchema = z.object({
  receiptDate: z
    .string()
    .min(1, 'Vui lòng chọn ngày nhập')
    .refine((value) => {
      const { min, max } = getReceiptDateRange();
      return value >= min && value <= max;
    }, RECEIPT_DATE_OUT_OF_RANGE_MESSAGE),
  purchaseOrderIds: z
    .array(z.string().trim().min(1))
    .min(1, 'Vui lòng chọn ít nhất một PO cần nhập'),
  requiresIqc: z.enum(['no', 'yes']),
  assetType: z.enum(InventoryReceiptAssetType),
  items: z
    .array(inventoryReceiptPurchaseItemSchema)
    .min(1, 'Cần ít nhất một dòng vật tư'),
});

export type CreateInventoryReceiptPurchaseFormSchema = z.input<
  typeof createInventoryReceiptPurchaseFormSchema
>;

export const createInventoryReceiptPurchaseFormDefaultValues: CreateInventoryReceiptPurchaseFormSchema =
  {
    receiptDate: '',
    purchaseOrderIds: [],
    requiresIqc: 'no',
    assetType: InventoryReceiptAssetType.COMPANY,
    items: [],
  };
