import { NumericCellInput } from '@/components/shared/primitives/NumericCellInput';
import { FieldError } from '@/components/ui/field';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
} from '@/components/ui/input-group';
import { updateProductionOrderFormDefaultValues } from '@/features/production-orders/schemas/update-production-order.schema';
import { withForm } from '@/hooks/use-app-form';
import { decimalFormatter } from '@/lib/currency';
import type { ProductionOrderDetailItem } from '@/lib/types/production-order.type';
import { cn } from '@/lib/utils';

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

function getAcceptedNgMode(index: number, isQuantity: boolean) {
  if (isQuantity) {
    return {
      unit: 'QUANTITY',
      name: `items[${index}].ngQuantity` as const,
      max: undefined,
      decimalScale: 4,
      inputLabel: 'NG chấp nhận theo số lượng',
    };
  }
  return {
    unit: 'PERCENT',
    name: `items[${index}].ngPercent` as const,
    max: 100,
    decimalScale: 2,
    inputLabel: 'NG chấp nhận theo %',
  };
}

export const ProductionOrderAcceptedNgCell = withForm({
  defaultValues: updateProductionOrderFormDefaultValues,
  props: {
    index: 0,
    unitName: '',
    isSaving: false,
  },
  render: function Render({ form, index, unitName, isSaving }) {
    const unitOptions = [
      { value: 'PERCENT', label: '%' },
      { value: 'QUANTITY', label: unitName },
    ];

    const selectUnit = (selectedUnit: string) => {
      const isQuantity = selectedUnit === 'QUANTITY';
      form.setFieldValue(
        `items[${index}].ngPercent`,
        isQuantity ? undefined : 0,
      );
      form.setFieldValue(
        `items[${index}].ngQuantity`,
        isQuantity ? 0 : undefined,
      );
    };

    return (
      <form.Subscribe
        selector={(state) => ({
          isQuantity: state.values.items[index]?.ngQuantity !== undefined,
          quantity: state.values.items[index]?.quantity ?? 0,
          ngPercent: state.values.items[index]?.ngPercent ?? 0,
        })}
      >
        {({ isQuantity, quantity, ngPercent }) => {
          const mode = getAcceptedNgMode(index, isQuantity);

          return (
            <form.Field key={mode.unit} name={mode.name}>
              {(field) => {
                const isInvalid = field.state.meta.errors.length > 0;

                return (
                  <div className="flex items-center justify-end gap-2">
                    {isInvalid && (
                      <FieldError
                        errors={field.state.meta.errors}
                        className="text-xs whitespace-nowrap"
                      />
                    )}
                    {!isInvalid && !isQuantity && (
                      <span className="text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                        ={' '}
                        {formatAcceptedNgQuantity(
                          quantity,
                          ngPercent,
                          unitName,
                        )}
                      </span>
                    )}
                    <InputGroup className="h-8 w-44 bg-card focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/35">
                      <NumericCellInput
                        onFocus={(event) => {
                          const input = event.target;
                          requestAnimationFrame(() => input.select());
                        }}
                        min={0}
                        max={mode.max}
                        decimalScale={mode.decimalScale}
                        value={field.state.value}
                        onValueChange={field.handleChange}
                        disabled={isSaving}
                        className="h-full border-0 bg-transparent text-right shadow-none focus-visible:ring-0 aria-invalid:ring-0"
                        aria-invalid={isInvalid}
                        aria-label={mode.inputLabel}
                      />
                      <InputGroupAddon align="inline-end" className="gap-0.5">
                        {unitOptions.map((option) => (
                          <InputGroupButton
                            key={option.value}
                            aria-pressed={option.value === mode.unit}
                            className={cn(
                              'min-w-7',
                              option.value === mode.unit &&
                                'bg-foreground/8 font-semibold text-foreground',
                            )}
                            disabled={isSaving}
                            onClick={() => {
                              if (option.value !== mode.unit) {
                                selectUnit(option.value);
                              }
                            }}
                          >
                            {option.label}
                          </InputGroupButton>
                        ))}
                      </InputGroupAddon>
                    </InputGroup>
                  </div>
                );
              }}
            </form.Field>
          );
        }}
      </form.Subscribe>
    );
  },
});
