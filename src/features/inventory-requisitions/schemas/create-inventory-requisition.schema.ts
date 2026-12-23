import { isValid, parseISO } from 'date-fns';
import { z } from 'zod';

import { vnZone } from '@/lib/time';
import type { InventoryRequisitionLine } from '@/lib/types/inventory-requisition.type';
import { InventoryRequisitionType } from '@/lib/types/inventory-requisition.type';
import { roundDecimal } from '@/lib/utils';
import { emptyToNull, emptyToUndefined } from '@/lib/zod-transforms';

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
    message: 'SL lãnh vượt SL có thể lãnh',
    path: ['quantity'],
  })
  .refine(
    (item) => {
      const remainingBom = resolveRemainingBomQuantity(item.line);
      return remainingBom === null || item.quantity <= remainingBom;
    },
    { message: 'SL lãnh vượt SL BOM còn lại', path: ['quantity'] },
  );

export type InventoryRequisitionItemFormValue = z.input<
  typeof inventoryRequisitionItemFormSchema
>;

export const createInventoryRequisitionSchema = z
  .object({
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
      message: 'Vui lòng chọn Job cần lãnh vật tư',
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

export function resolveRemainingBomQuantity(
  line: Pick<
    RequisitionLineLike,
    'bomQuantity' | 'issuedQuantity' | 'awaitingIssueQuantity'
  >,
): number | null {
  if (line.bomQuantity === null) {
    return null;
  }

  const remaining = roundDecimal(
    line.bomQuantity -
      (line.issuedQuantity ?? 0) -
      (line.awaitingIssueQuantity ?? 0),
  );
  return Math.max(remaining, 0);
}

export function resolveMaxRequisitionQuantity(
  line: RequisitionLineLike,
): number {
  const remainingBom = resolveRemainingBomQuantity(line);
  if (remainingBom === null) {
    return line.issuableQuantity;
  }
  return Math.min(remainingBom, line.issuableQuantity);
}

export function toRequisitionLineSnapshot(
  line: InventoryRequisitionLine,
): InventoryRequisitionItemFormValue['line'] {
  return {
    itemCode: line.item.code,
    itemName: line.item.name,
    unitName: line.unit.name,
    itemImage: line.image,
    bomQuantity: line.bomQuantity,
    issuedQuantity: line.issuedQuantity,
    awaitingIssueQuantity: line.awaitingIssueQuantity,
    onHand: line.onHand,
    reservedQuantity: line.reservedQuantity,
    issuableQuantity: line.issuableQuantity,
    availableQuantity: line.availableQuantity,
  };
}

export function resolveDefaultRequisitionQuantity(
  line: RequisitionLineLike,
): number | undefined {
  const suggested = line.suggestedQuantity ?? 0;
  const candidate =
    suggested > 0 ? suggested : resolveMaxRequisitionQuantity(line);

  return candidate > 0 ? candidate : undefined;
}
