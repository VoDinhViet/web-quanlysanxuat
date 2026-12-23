import type { CreateOutsourcingOrderItemValue } from '@/features/outsourcing-orders/schemas/create-outsourcing-order.schema';

export type OutsourcingOrderItemTotals = {
  totalQuantity: number;
  totalWeight: number;
  totalArea: number;
};

type OutsourcingOrderItemMeasures = Pick<
  CreateOutsourcingOrderItemValue,
  'quantity' | 'weight' | 'area'
>;

export function sumOutsourcingOrderItemTotals(
  items: OutsourcingOrderItemMeasures[],
): OutsourcingOrderItemTotals {
  return items.reduce(
    (totals, item) => ({
      totalQuantity: totals.totalQuantity + (item.quantity ?? 0),
      totalWeight: totals.totalWeight + (item.weight ?? 0),
      totalArea: totals.totalArea + (item.area ?? 0),
    }),
    { totalQuantity: 0, totalWeight: 0, totalArea: 0 },
  );
}
