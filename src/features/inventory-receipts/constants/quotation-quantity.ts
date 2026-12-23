import { roundDecimal } from '@/lib/utils';

export function getProportionalQuotationQuantity(
  line: {
    quotationUnit?: string | null;
    quotationQuantity?: number | null;
    quantity: number;
  },
  quantity: number | undefined,
): number | undefined {
  if (
    !line.quotationUnit?.trim() ||
    line.quotationQuantity === null ||
    line.quotationQuantity === undefined ||
    line.quantity <= 0 ||
    quantity === undefined
  ) {
    return undefined;
  }

  return roundDecimal((line.quotationQuantity * quantity) / line.quantity);
}
