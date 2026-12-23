import { moneyDecimals } from '@/lib/currency';
import type { Currency } from '@/lib/types/order.type';
import type {
  BillableItems,
  BillableLine,
} from '@/lib/types/payment-request.type';
import { roundDecimal } from '@/lib/utils';

export type BilledQuantityByReceiptItemId = Partial<Record<string, number>>;

export function isCreditLine(line: BillableLine) {
  return line.unbilledQuantity < 0;
}

export function limitToUnbilled(
  lines: BillableLine[],
  chosenQuantities: BilledQuantityByReceiptItemId,
): BilledQuantityByReceiptItemId {
  const limited: BilledQuantityByReceiptItemId = {};
  for (const line of lines) {
    const chosen = chosenQuantities[line.inventoryReceiptItemId];
    if (chosen === undefined || isCreditLine(line)) continue;
    limited[line.inventoryReceiptItemId] = Math.min(
      chosen,
      line.unbilledQuantity,
    );
  }
  return limited;
}

export function previewLineAmount(line: BillableLine, quantity: number) {
  if (quantity === line.unbilledQuantity) return line.amount;

  const decimals = moneyDecimals(line.currency);
  const subtotal = roundDecimal(quantity * line.unitPrice, decimals);
  const vatAmount = roundDecimal((subtotal * line.vatPercent) / 100, decimals);
  return roundDecimal(subtotal + vatAmount, decimals);
}

export function previewPaymentRequest(
  billableItems: BillableItems,
  quantityByReceiptItemId: BilledQuantityByReceiptItemId,
  currency: Currency,
) {
  const decimals = moneyDecimals(currency);
  const goodsAmountByOrderId = new Map<string, number>();
  let goodsAmount = 0;
  let creditAmount = 0;

  for (const line of billableItems.lines) {
    if (line.currency !== currency) continue;
    if (isCreditLine(line)) {
      creditAmount += line.amount;
      continue;
    }

    const quantity = quantityByReceiptItemId[line.inventoryReceiptItemId];
    if (quantity === undefined) continue;

    const amount = previewLineAmount(line, quantity);
    goodsAmount += amount;
    goodsAmountByOrderId.set(
      line.purchaseOrderId,
      (goodsAmountByOrderId.get(line.purchaseOrderId) ?? 0) + amount,
    );
  }

  let otherCost = 0;
  let advanceAmount = 0;
  for (const order of billableItems.purchaseOrders) {
    const orderAmount = goodsAmountByOrderId.get(order.id);
    if (orderAmount === undefined) continue;

    otherCost += order.otherCost;
    advanceAmount += roundDecimal(
      Math.min(order.advancePaymentAmount, orderAmount),
      decimals,
    );
  }

  return {
    goodsAmount: roundDecimal(goodsAmount, decimals),
    creditAmount: roundDecimal(creditAmount, decimals),
    otherCost: roundDecimal(otherCost, decimals),
    advanceAmount: roundDecimal(advanceAmount, decimals),
    requestedAmount: roundDecimal(
      goodsAmount + creditAmount + otherCost - advanceAmount,
      decimals,
    ),
  };
}
