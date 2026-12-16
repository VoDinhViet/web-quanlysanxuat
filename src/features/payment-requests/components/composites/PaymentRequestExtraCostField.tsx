import { Diskette, HandMoney, Notes } from '@solar-icons/react';
import { Loader2 } from 'lucide-react';
import { NumericFormat } from 'react-number-format';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { PaymentRequestFormSection } from '@/features/payment-requests/components/composites/PaymentRequestFormSection';
import {
  currencySymbols,
  currencyUnitLabels,
  formatSignedAmount,
  moneyDecimals,
} from '@/lib/currency';
import type { Currency } from '@/lib/types/order.type';

type ExtraCost = {
  extraCost: number;
  extraCostNote: string | null;
};

type PaymentRequestExtraCostFieldProps = {
  extraCost: number;
  extraCostNote?: string | null;
  currentExtraCost: number;
  currentExtraCostNote: string;
  currency: Currency;
  editable: boolean;
  hasUnsavedChanges?: boolean;
  isSaving?: boolean;
  errorMessage?: string | null;
  onExtraCostChange: (value: ExtraCost) => void;
  onSave?: () => void;
  onRevert?: () => void;
};

export function PaymentRequestExtraCostField({
  extraCost,
  extraCostNote = '',
  currentExtraCost,
  currentExtraCostNote,
  currency,
  editable,
  hasUnsavedChanges = false,
  isSaving = false,
  errorMessage = null,
  onExtraCostChange,
  onSave,
  onRevert,
}: PaymentRequestExtraCostFieldProps) {
  const symbol = currencySymbols[currency];

  if (!editable) {
    if (!extraCost && !extraCostNote) return null;

    return (
      <div className="min-w-0 space-y-1 text-xs">
        <span className="flex items-center gap-1.5 font-medium text-foreground">
          <HandMoney className="size-4 text-muted-foreground" />
          Chi phí phát sinh:
          <span className="font-semibold text-primary tabular-nums">
            {formatSignedAmount(extraCost)} {currencyUnitLabels[currency]}
          </span>
        </span>
        {extraCostNote && (
          <p className="pl-5.5 whitespace-pre-line text-muted-foreground italic">
            Lý do: {extraCostNote}
          </p>
        )}
      </div>
    );
  }

  return (
    <PaymentRequestFormSection
      title="Chi phí phát sinh"
      description="Khoản phát sinh sau khi đặt hàng (giao ngoài giờ, bốc dỡ...), được cộng vào số đề nghị chi."
    >
      <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
        <div className="min-w-0 space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="payment-request-extra-cost"
              className="flex items-center gap-1.5 text-xs font-medium text-foreground"
            >
              <HandMoney className="size-4 text-muted-foreground" />
              Số tiền phát sinh
            </label>
            {!!currentExtraCost && (
              <span className="text-[11px] font-medium text-primary">
                {formatSignedAmount(currentExtraCost)} {symbol}
              </span>
            )}
          </div>
          <NumericFormat
            id="payment-request-extra-cost"
            customInput={Input}
            thousandSeparator="."
            decimalSeparator=","
            suffix={` ${symbol}`}
            allowNegative
            decimalScale={moneyDecimals(currency)}
            placeholder={`0 ${symbol}`}
            className="h-8 bg-card font-mono text-xs text-foreground tabular-nums placeholder:font-sans placeholder:text-muted-foreground/75"
            aria-invalid={Boolean(errorMessage)}
            value={currentExtraCost || ''}
            onValueChange={({ floatValue }) =>
              onExtraCostChange({
                extraCost: floatValue ?? 0,
                extraCostNote: currentExtraCostNote.trim() || null,
              })
            }
          />
        </div>

        <div className="min-w-0 space-y-1.5">
          <label
            htmlFor="payment-request-extra-cost-note"
            className="flex items-center gap-1.5 text-xs font-medium text-foreground"
          >
            <Notes className="size-4 text-muted-foreground" />
            Lý do phát sinh
          </label>
          <Textarea
            id="payment-request-extra-cost-note"
            className="min-h-16 resize-y bg-card text-xs placeholder:text-muted-foreground/75"
            placeholder="Nhập lý do hoặc diễn giải chi phí phát sinh..."
            maxLength={1000}
            value={currentExtraCostNote}
            onChange={(event) =>
              onExtraCostChange({
                extraCost: currentExtraCost,
                extraCostNote: event.target.value,
              })
            }
          />
        </div>
      </div>

      {errorMessage && (
        <p role="alert" className="text-xs text-destructive">
          {errorMessage}
        </p>
      )}

      {hasUnsavedChanges && (
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            disabled={isSaving || Boolean(errorMessage)}
            onClick={onSave}
            className="h-8 gap-1.5 text-xs"
          >
            {isSaving ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Diskette className="size-3.5" />
            )}
            Lưu phát sinh
          </Button>
          {onRevert && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isSaving}
              onClick={onRevert}
              className="h-8 text-xs text-muted-foreground hover:text-foreground"
            >
              Hoàn tác
            </Button>
          )}
        </div>
      )}
    </PaymentRequestFormSection>
  );
}
