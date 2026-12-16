import { z } from 'zod';

import {
  getReceiptDateRange,
  RECEIPT_DATE_OUT_OF_RANGE_MESSAGE,
} from '@/features/inventory-receipts/constants/receipt-date';

import { inventoryReceiptItemFormSchema } from '@/features/inventory-receipts/schemas/inventory-receipt-item-form.schema';
import {
  InventoryReceiptAssetType,
  InventoryReceiptType,
} from '@/lib/types/inventory-receipt.type';
import { emptyToUndefined, toIsoDate } from '@/lib/zod-transforms';

// Wire contract for POST /api/inventory-receipts — also the client-side onSubmit
// validator for CreateInventoryReceiptForm. `code` bỏ trống để BE tự sinh
// (PNK-{năm}-xxxxx). Mọi field optional transform ""→undefined, cùng idiom
// create-order.schema.ts. Deliberately shares no field definitions with
// update-inventory-receipt.schema.ts — trên PATCH thiếu key nghĩa là "không đổi",
// nên hai luồng cần transform rỗng khác nhau (undefined ở đây, null ở update).
export const createInventoryReceiptSchema = z.object({
  code: z
    .string()
    .trim()
    .max(50, 'Mã tối đa 50 ký tự')
    .transform(emptyToUndefined),
  receiptType: z.enum(InventoryReceiptType),
  // Optional cùng lý do requiresIqc bên dưới — mọi làn tạo phiếu đều có select thật cho field
  // này (giá trị luôn xác định trước khi submit), chỉ optional ở tầng wire vì BE tự default
  // COMPANY khi thiếu key.
  assetType: z.enum(InventoryReceiptAssetType).optional(),
  receiptDate: z
    .string()
    .min(1, 'Vui lòng chọn ngày chứng từ')
    .refine((value) => {
      const { min, max } = getReceiptDateRange();
      return value >= min && value <= max;
    }, RECEIPT_DATE_OUT_OF_RANGE_MESSAGE)
    .transform(toIsoDate),
  supplierId: z.string().trim().transform(emptyToUndefined),
  customerId: z.string().trim().transform(emptyToUndefined),
  purchaseRequestId: z.string().trim().transform(emptyToUndefined),
  productionOrderId: z.string().trim().transform(emptyToUndefined),
  productionJobId: z.string().trim().transform(emptyToUndefined),
  // Plain optional boolean, not a ""→undefined string transform like its neighbors — only
  // CreateInventoryReceiptPurchaseForm.tsx sets it (already a real boolean by submit time);
  // CreateInventoryReceiptForm.tsx has no UI for it and omits the key entirely.
  requiresIqc: z.boolean().optional(),
  note: z
    .string()
    .trim()
    .max(1000, 'Ghi chú tối đa 1000 ký tự')
    .transform(emptyToUndefined),
  // PO / Lý do nhập — BE bắt buộc khi receiptType = OTHER; làn "Nhập từ khác" và "Khách hàng" tự refine bắt buộc.
  reason: z
    .string()
    .trim()
    .max(500, 'Lý do tối đa 500 ký tự')
    .transform(emptyToUndefined),
  items: z
    .array(inventoryReceiptItemFormSchema)
    .min(1, 'Phiếu cần ít nhất một dòng vật tư'),
});

export type CreateInventoryReceiptSchema = z.input<
  typeof createInventoryReceiptSchema
>;

export const createInventoryReceiptFormDefaultValues: CreateInventoryReceiptSchema =
  {
    code: '',
    receiptType: InventoryReceiptType.PURCHASE,
    receiptDate: '',
    supplierId: '',
    customerId: '',
    purchaseRequestId: '',
    productionOrderId: '',
    productionJobId: '',
    note: '',
    reason: '',
    items: [],
  };
