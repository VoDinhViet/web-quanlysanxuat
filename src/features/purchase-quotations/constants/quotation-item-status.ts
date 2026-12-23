import type { PickedQuotationItemValue } from '@/features/purchase-quotations/schemas/create-purchase-quotation.schema';

type QuotationItemStatus = {
  requestedTotal: number;
  quotedTotal: number;
  allocation: PickedQuotationItemValue['allocations'][number] | undefined;
  isAdjusted: boolean;
  isOver: boolean;
  needsReason: boolean;
  pricedSupplierCount: number;
};

export function getQuotationItemStatus(
  item: PickedQuotationItemValue,
): QuotationItemStatus {
  const requestedTotal = item.allocations.reduce(
    (sum, allocation) => sum + allocation.requestedQuantity,
    0,
  );
  const quotedTotal = item.allocations.reduce(
    (sum, allocation) => sum + (allocation.quantity ?? 0),
    0,
  );
  const allocation =
    item.allocations.length === 1 ? item.allocations[0] : undefined;
  const isAdjusted = allocation !== undefined && quotedTotal !== requestedTotal;
  const isOver = allocation !== undefined && quotedTotal > requestedTotal;
  const needsReason = isOver && !allocation.quantityAdjustmentReason.trim();

  return {
    requestedTotal,
    quotedTotal,
    allocation,
    isAdjusted,
    isOver,
    needsReason,
    pricedSupplierCount: item.suppliers.filter(
      (supplier) => supplier.unitPrice !== undefined,
    ).length,
  };
}
