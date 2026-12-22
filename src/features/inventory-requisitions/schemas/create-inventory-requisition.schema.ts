import { isValid, parseISO } from 'date-fns';
import { z } from 'zod';

import { vnZone } from '@/lib/time';
import { InventoryRequisitionType } from '@/lib/types/inventory-requisition.type';
import { roundDecimal } from '@/lib/utils';
import { emptyToNull, emptyToUndefined } from '@/lib/zod-transforms';

// Snapshot dòng picker giữ trong form. Không chỉ để hiển thị: 2 `.refine` bên dưới đọc chính nó
// để chặn E231/E232 ngay trên client thay vì round-trip lên server. Gom một key thay vì rải phẳng
// (khác inventoryReceiptPurchaseItemSchema's itemLabel/itemUnit/requestedQuantity) để chỗ
// strip ở validator (create-inventory-requisition.api.ts) là một dòng, và nhìn schema là biết
// ngay field nào lên wire.
const requisitionLineSnapshotSchema = z.object({
  itemCode: z.string(),
  itemName: z.string(),
  unitName: z.string(),
  itemImage: z.object({ url: z.string() }).nullish(),
  bomQuantity: z.number().nullable(),
  issuedQuantity: z.number().nullable(),
  awaitingIssueQuantity: z.number().nullable(),
  onHand: z.number(),
  reservedQuantity: z.number(),
  issuableQuantity: z.number(),
  availableQuantity: z.number(),
});

// = CreateInventoryRequisitionItemReqDto + `line` (snapshot UI-only, strip ở server function).
export const inventoryRequisitionItemFormSchema = z
  .object({
    itemId: z.uuid(),
    quantity: z
      .number('Vui lòng nhập SL lãnh')
      .positive('SL lãnh phải lớn hơn 0')
      .optional()
      .pipe(z.number('Vui lòng nhập SL lãnh')),
    note: z
      .string()
      .trim()
      .max(500, 'Ghi chú tối đa 500 ký tự')
      .transform(emptyToNull),
    line: requisitionLineSnapshotSchema,
  })
  .refine((item) => item.quantity <= item.line.issuableQuantity, {
    message: 'SL lãnh vượt SL có thể lãnh', // backend E231
    path: ['quantity'],
  })
  .refine(
    (item) =>
      item.line.bomQuantity === null ||
      item.quantity <=
        Math.max(
          0,
          roundDecimal(
            item.line.bomQuantity -
              (item.line.issuedQuantity ?? 0) -
              (item.line.awaitingIssueQuantity ?? 0),
          ),
        ),
    { message: 'SL lãnh vượt SL BOM còn lại', path: ['quantity'] }, // backend E232
  );

export type InventoryRequisitionItemFormValue = z.input<
  typeof inventoryRequisitionItemFormSchema
>;

// Wire contract for POST /api/inventory-requisitions — also the client-side onSubmit validator
// for CreateInventoryRequisitionForm. Field không bắt buộc dùng `emptyToUndefined` (POST —
// thiếu key nghĩa là "không nhập"); riêng `note` là `nullable: true` ở DTO nên dùng `emptyToNull`.
export const createInventoryRequisitionSchema = z
  .object({
    // Giá trị của DateTimePicker là giờ tường Việt Nam (`yyyy-MM-dd'T'HH:mm`), lên wire là mốc UTC.
    requisitionDate: z
      .string()
      .trim()
      .min(1, 'Vui lòng chọn ngày giờ lãnh')
      .refine(
        (value) => isValid(parseISO(value, { in: vnZone })),
        'Ngày giờ lãnh không hợp lệ',
      )
      .transform((value) =>
        new Date(parseISO(value, { in: vnZone })).toISOString(),
      ),
    type: z.enum(InventoryRequisitionType),
    departmentId: z.string().trim().transform(emptyToUndefined),
    productionOrderId: z.string().trim().transform(emptyToUndefined),
    productionJobId: z.string().trim().transform(emptyToUndefined),
    // One step of the job; empty means the whole job (backend E374 if not the job's own step).
    productionJobOperationId: z.string().trim().transform(emptyToUndefined),
    reason: z
      .string()
      .trim()
      .max(500, 'Lý do tối đa 500 ký tự')
      .transform(emptyToUndefined),
    note: z
      .string()
      .trim()
      .max(1000, 'Ghi chú tối đa 1000 ký tự')
      .transform(emptyToNull),
    items: z
      .array(inventoryRequisitionItemFormSchema)
      .min(1, 'Phiếu cần ít nhất một dòng vật tư'),
  })
  .refine(
    (value) =>
      value.type !== InventoryRequisitionType.PRODUCTION ||
      Boolean(value.productionJobId),
    {
      message: 'Vui lòng chọn Job cần lãnh vật tư', // backend E233
      path: ['productionJobId'],
    },
  );

export type CreateInventoryRequisitionSchema = z.input<
  typeof createInventoryRequisitionSchema
>;

export const createInventoryRequisitionFormDefaultValues: CreateInventoryRequisitionSchema =
  {
    requisitionDate: '',
    type: InventoryRequisitionType.PRODUCTION,
    departmentId: '',
    productionOrderId: '',
    productionJobId: '',
    productionJobOperationId: '',
    reason: '',
    note: '',
    items: [],
  };

export type RequisitionLineLike = {
  bomQuantity: number | null;
  issuedQuantity: number | null;
  awaitingIssueQuantity: number | null;
  issuableQuantity: number;
  suggestedQuantity?: number | null;
};

/**
 * Tính SL lãnh mặc định cho dòng vật tư khi chọn vào phiếu:
 * - Nếu thuộc Job (có bomQuantity): không vượt quá SL BOM còn lại (BOM - đã lãnh - chờ xuất) và không vượt tồn kho có thể lãnh.
 * - Nếu lãnh thủ công / khác: bằng SL có thể lãnh trong kho (issuableQuantity).
 */
export function resolveDefaultRequisitionQuantity(
  line: RequisitionLineLike,
): number | undefined {
  const bomRemaining =
    line.bomQuantity !== null
      ? Math.max(
          0,
          roundDecimal(
            line.bomQuantity -
              (line.issuedQuantity ?? 0) -
              (line.awaitingIssueQuantity ?? 0),
          ),
        )
      : null;

  const maxIssuable =
    bomRemaining !== null
      ? Math.min(bomRemaining, line.issuableQuantity)
      : line.issuableQuantity;

  const candidate =
    line.suggestedQuantity !== undefined &&
    line.suggestedQuantity !== null &&
    line.suggestedQuantity > 0
      ? line.suggestedQuantity
      : maxIssuable;

  return candidate > 0 ? candidate : undefined;
}
