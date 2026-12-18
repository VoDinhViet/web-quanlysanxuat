import { NumericCellInput } from '@/components/shared/primitives/NumericCellInput';
import { FieldError } from '@/components/ui/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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

// The quantity a percent stands for, so the user sees the concrete count next to the percent.
function formatAcceptedNgQuantity(
  quantity: number,
  ngPercent: number,
  unitName: string,
): string {
  return `${decimalFormatter.format((quantity * ngPercent) / 100)} ${unitName}`;
}

// The accepted NG is entered as a percent or as a fixed quantity; the select switches the mode and
// the form keeps only the active field set.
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

    return (
      <form.Subscribe
        selector={(state) => ({
          isQuantity: state.values.items[index]?.ngQuantity !== undefined,
          quantity: state.values.items[index]?.quantity ?? 0,
          ngPercent: state.values.items[index]?.ngPercent ?? 0,
        })}
      >
        {({ isQuantity, quantity, ngPercent }) => (
          <div className="ml-auto flex w-40 flex-col items-end gap-1">
            <div className="flex items-start justify-end gap-1">
              {isQuantity ? (
                <form.Field name={`items[${index}].ngQuantity`}>
                  {(field) => (
                    <div className="flex w-16 flex-col items-end gap-1">
                      <NumericCellInput
                        min={0}
                        value={field.state.value}
                        onValueChange={field.handleChange}
                        disabled={isSaving}
                        aria-label="NG chấp nhận theo số lượng"
                      />
                      <FieldError
                        errors={field.state.meta.errors}
                        className="text-right text-xs"
                      />
                    </div>
                  )}
                </form.Field>
              ) : (
                <form.Field name={`items[${index}].ngPercent`}>
                  {(field) => (
                    <div className="flex w-16 flex-col items-end gap-1">
                      <NumericCellInput
                        min={0}
                        max={100}
                        decimalScale={2}
                        value={field.state.value}
                        onValueChange={field.handleChange}
                        disabled={isSaving}
                        aria-label="NG chấp nhận theo %"
                      />
                      <FieldError
                        errors={field.state.meta.errors}
                        className="text-right text-xs"
                      />
                    </div>
                  )}
                </form.Field>
              )}
              <Select
                items={unitOptions}
                value={isQuantity ? 'QUANTITY' : 'PERCENT'}
                onValueChange={(mode) => {
                  form.setFieldValue(
                    `items[${index}].ngPercent`,
                    mode === 'PERCENT' ? 0 : undefined,
                  );
                  form.setFieldValue(
                    `items[${index}].ngQuantity`,
                    mode === 'QUANTITY' ? 0 : undefined,
                  );
                }}
                disabled={isSaving}
              >
                <SelectTrigger
                  aria-label="Đơn vị NG chấp nhận"
                  className="h-8 w-20 text-xs"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {unitOptions.map((option) => (
                    <SelectItem
                      key={option.value}
                      value={option.value}
                      className="text-xs"
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {isQuantity ? null : (
              <span className="text-xs text-muted-foreground tabular-nums">
                = {formatAcceptedNgQuantity(quantity, ngPercent, unitName)}
              </span>
            )}
          </div>
        )}
      </form.Subscribe>
    );
  },
});
