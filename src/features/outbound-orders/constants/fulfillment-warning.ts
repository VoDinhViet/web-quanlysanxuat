import { decimalFormatter } from '@/lib/currency';

type FulfillmentWarning = {
  tone: 'error' | 'warning';
  message: string;
};

type GetFulfillmentWarningArgs = {
  // OK + NG quantity typed for the line.
  fulfilledQuantity: number;
  orderedQuantity: number;
  issuedQuantity: number;
  // Omit to skip the stock check (a draft being edited already holds part of its own stock).
  availableQuantity?: number;
};

// Over the PO remainder is an error (the backend rejects it with E193); over the available stock
// is only a hint, because the backend checks stock again per compartment when the DO is approved.
export function getFulfillmentWarning({
  fulfilledQuantity,
  orderedQuantity,
  issuedQuantity,
  availableQuantity,
}: GetFulfillmentWarningArgs): FulfillmentWarning | undefined {
  const remainingQuantity = Math.max(0, orderedQuantity - issuedQuantity);
  if (fulfilledQuantity > remainingQuantity) {
    return {
      tone: 'error',
      message: `Vượt SL còn lại (${decimalFormatter.format(remainingQuantity)})`,
    };
  }
  if (
    availableQuantity !== undefined &&
    fulfilledQuantity > availableQuantity
  ) {
    return {
      tone: 'warning',
      message: `Vượt tồn khả dụng (${decimalFormatter.format(availableQuantity)})`,
    };
  }
  return undefined;
}

export const fulfillmentWarningInputClassNames = {
  error: 'border-destructive focus-visible:ring-destructive/30',
  warning: 'border-warning focus-visible:ring-warning/30',
} satisfies Record<FulfillmentWarning['tone'], string>;

export const fulfillmentWarningTextClassNames = {
  error: 'text-destructive',
  warning: 'text-warning-ink',
} satisfies Record<FulfillmentWarning['tone'], string>;
