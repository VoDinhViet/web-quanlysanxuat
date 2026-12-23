import type { PurchaseOrderDetail } from '@/lib/types/purchase-order.type';
import { roundDecimal } from '@/lib/utils';

export function getProportionalQuotationQuantity(
  line: PurchaseOrderDetail['items'][number],
  quantity: number | undefined,
): number | undefined {
  if (
    !line.quotationUnit?.trim() ||
    line.quotationQuantity === null ||
    line.quantity <= 0 ||
    quantity === undefined
  ) {
    return undefined;
  }

  return roundDecimal((line.quotationQuantity * quantity) / line.quantity);
}
