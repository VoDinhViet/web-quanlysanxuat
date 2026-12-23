import { useField } from '@tanstack/react-form';
import { NumericCellInput } from '@/components/shared/primitives/NumericCellInput';
import { FieldError } from '@/components/ui/field';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
} from '@/components/ui/input-group';
import { updateProductionOrderFormDefaultValues } from '@/features/production-orders/schemas/update-production-order.schema';
import { withForm } from '@/hooks/use-app-form';
import { decimalFormatter } from '@/lib/currency';
import type { ProductionOrderDetailItem } from '@/lib/types/production-order.type';

type ProductionOrderAcceptedNgTextProps = {
  item: ProductionOrderDetailItem;
};

export function ProductionOrderAcceptedNgText({
  item,
}: ProductionOrderAcceptedNgTextProps) {
  const unitName = item.item.unit.name;

  return (
    <span className="text-muted-foreground tabular-nums">
      {item.ngQuantity === null
        ? `${decimalFormatter.format(item.ngPercent)}% = ${formatAcceptedNgQuantity(item.quantity, item.ngPercent, unitName)}`
        : `${decimalFormatter.format(item.ngQuantity)} ${unitName}`}
    </span>
  );
}

function formatAcceptedNgQuantity(
  quantity: number,
  ngPercent: number,
  unitName: string,
): string {
  return `${decimalFormatter.format((quantity * ngPercent) / 100)} ${unitName}`;
}

function derivePercent(
  quantity: number,
  ngQuantity: number,
): number | undefined {
  if (quantity <= 0) return undefined;
  return Math.round((ngQuantity / quantity) * 10_000) / 100;
}

function deriveQuantity(quantity: number, ngPercent: number): number {
  return Math.round(quantity * ngPercent * 100) / 10_000;
}

type AcceptedNgInputProps = {
  value: number | undefined;
  onValueChange: (value: number | undefined) => void;
  suffix: string;
  inputLabel: string;
  max?: number;
  decimalScale: number;
  isInvalid: boolean;
  disabled: boolean;
};

function AcceptedNgInput({
  value,
  onValueChange,
  suffix,
  inputLabel,
  max,
  decimalScale,
  isInvalid,
  disabled,
}: AcceptedNgInputProps) {
  return (
    <InputGroup className="h-8 w-24 bg-card focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/35">
      <NumericCellInput
        onFocus={(event) => {
          const input = event.target;
          requestAnimationFrame(() => input.select());
        }}
        min={0}
        max={max}
        decimalScale={decimalScale}
        value={value}
        onValueChange={(nextValue) => {
          if (nextValue !== value) onValueChange(nextValue);
        }}
        disabled={disabled}
        className="h-full border-0 bg-transparent text-right shadow-none focus-visible:ring-0 aria-invalid:ring-0"
        aria-invalid={isInvalid}
        aria-label={inputLabel}
      />
      <InputGroupAddon align="inline-end">
        <InputGroupText className="text-xs">{suffix}</InputGroupText>
      </InputGroupAddon>
    </InputGroup>
  );
}

export const ProductionOrderAcceptedNgCell = withForm({
  defaultValues: updateProductionOrderFormDefaultValues,
  props: {
    index: 0,
    unitName: '',
    isSaving: false,
  },
  render: function Render({ form, index, unitName, isSaving }) {
    const quantity = useField({ form, name: `items[${index}].quantity` }).state
      .value;
    const percentField = useField({ form, name: `items[${index}].ngPercent` });
    const quantityField = useField({
      form,
      name: `items[${index}].ngQuantity`,
    });

    const ngPercent = percentField.state.value;
    const ngQuantity = quantityField.state.value;
    const errors = [
      ...percentField.state.meta.errors,
      ...quantityField.state.meta.errors,
    ];

    let shownPercent = ngPercent;
    if (ngQuantity !== undefined) {
      shownPercent = derivePercent(quantity ?? 0, ngQuantity);
    }
    let shownQuantity = ngQuantity;
    if (ngPercent !== undefined) {
      shownQuantity = deriveQuantity(quantity ?? 0, ngPercent);
    }
    const isPercentWithinLimit = (shownPercent ?? 0) <= 100;

    return (
      <div className="flex items-center justify-end gap-1.5">
        {errors.length > 0 && (
          <FieldError
            errors={errors.slice(0, 1)}
            className="mr-1 text-xs whitespace-nowrap"
          />
        )}
        <AcceptedNgInput
          value={shownPercent}
          onValueChange={(value) => {
            quantityField.handleChange(undefined);
            percentField.handleChange(value);
          }}
          suffix="%"
          inputLabel="NG chấp nhận theo %"
          max={isPercentWithinLimit ? 100 : undefined}
          decimalScale={2}
          isInvalid={errors.length > 0}
          disabled={isSaving}
        />
        <span className="text-xs text-muted-foreground">=</span>
        <AcceptedNgInput
          value={shownQuantity}
          onValueChange={(value) => {
            percentField.handleChange(undefined);
            quantityField.handleChange(value);
          }}
          suffix={unitName}
          inputLabel="NG chấp nhận theo số lượng"
          decimalScale={4}
          isInvalid={errors.length > 0}
          disabled={isSaving}
        />
      </div>
    );
  },
});
