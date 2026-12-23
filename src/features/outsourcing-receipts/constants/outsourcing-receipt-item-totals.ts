import type { CreateOutsourcingReceiptItemValue } from '@/features/outsourcing-receipts/schemas/create-outsourcing-receipt.schema';

export type OutsourcingReceiptItemTotals = {
  totalQuantity: number;
  totalWeight: number;
  totalArea: number;
};

export function sumOutsourcingReceiptItemTotals(
  items: CreateOutsourcingReceiptItemValue[],
): OutsourcingReceiptItemTotals {
  return items.reduce(
    (totals, item) => ({
      totalQuantity: totals.totalQuantity + (item.quantity ?? 0),
      totalWeight: totals.totalWeight + (item.weight ?? 0),
      totalArea: totals.totalArea + (item.area ?? 0),
    }),
    { totalQuantity: 0, totalWeight: 0, totalArea: 0 },
  );
}
