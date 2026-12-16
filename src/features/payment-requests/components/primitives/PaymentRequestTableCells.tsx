import { Eye } from 'lucide-react';
import { RoutePermissionGate } from '@/components/shared/primitives/RoutePermissionGate';
import { LinkButton } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { currencySymbols, decimalFormatter } from '@/lib/currency';
import type { Currency } from '@/lib/types/order.type';

type PaymentRequestAmountCellProps = {
  value: number;
  currency: Currency;
};

// Same idiom as PurchaseOrderAmountCell.
export function PaymentRequestAmountCell({
  value,
  currency,
}: PaymentRequestAmountCellProps) {
  return (
    <span className="tabular-nums">
      {decimalFormatter.format(value)} {currencySymbols[currency]}
    </span>
  );
}

// Icon action button with tooltip linking to the detail page (mirroring users table pattern).
export function PaymentRequestActionsCell({
  paymentRequestId,
}: {
  paymentRequestId: string;
}) {
  return (
    <div className="flex items-center justify-center">
      <RoutePermissionGate route="/manage/payment-requests/$paymentRequestId">
        <Tooltip>
          <TooltipTrigger
            render={
              <LinkButton
                to="/manage/payment-requests/$paymentRequestId"
                params={{ paymentRequestId }}
                variant="outline"
                size="icon-sm"
                aria-label="Xem chi tiết"
                className="text-muted-foreground hover:border-border hover:text-primary"
              >
                <Eye className="size-3.5" />
              </LinkButton>
            }
          />
          <TooltipContent>Xem chi tiết</TooltipContent>
        </Tooltip>
      </RoutePermissionGate>
    </div>
  );
}
