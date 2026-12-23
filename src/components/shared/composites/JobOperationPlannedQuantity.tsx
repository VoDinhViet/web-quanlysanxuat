import { decimalFormatter } from '@/lib/currency';
import type { ProductionJobOperation } from '@/lib/types/production-job.type';
import { cn, getRequiredQuantity } from '@/lib/utils';

type JobOperationPlannedQuantityProps = {
  operation: ProductionJobOperation;
};

export function JobOperationPlannedQuantity({
  operation,
}: JobOperationPlannedQuantityProps) {
  const { inputQuantity, plannedQuantity } = operation;
  const plannedText = decimalFormatter.format(plannedQuantity);

  if (inputQuantity === null) return plannedText;

  const inputText = decimalFormatter.format(inputQuantity);

  return (
    <span
      className="whitespace-nowrap"
      title={`Đã nhận từ bước trước ${inputText}, kế hoạch ${plannedText}`}
    >
      <span
        className={cn(
          'font-semibold',
          resolveInputClassName(
            inputQuantity,
            getRequiredQuantity(operation) ?? plannedQuantity,
          ),
        )}
      >
        {inputText}
      </span>
      <span className="text-muted-foreground"> / {plannedText}</span>
    </span>
  );
}

function resolveInputClassName(
  inputQuantity: number,
  requiredQuantity: number,
) {
  if (inputQuantity >= requiredQuantity) return 'text-success-ink';
  if (inputQuantity > 0) return 'text-warning-ink';
  return 'text-muted-foreground';
}
