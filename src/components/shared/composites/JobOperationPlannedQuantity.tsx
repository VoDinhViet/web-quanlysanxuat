import { decimalFormatter } from '@/lib/currency';
import type { ProductionJobOperation } from '@/lib/types/production-job.type';
import { cn } from '@/lib/utils';

type JobOperationPlannedQuantityProps = {
  operation: ProductionJobOperation;
};

/** "Received / planned" on an NG-threshold Job; a legacy Job has no input, only the plan. */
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
          resolveInputClassName(inputQuantity, plannedQuantity),
        )}
      >
        {inputText}
      </span>
      <span className="text-muted-foreground"> / {plannedText}</span>
    </span>
  );
}

function resolveInputClassName(inputQuantity: number, plannedQuantity: number) {
  if (inputQuantity >= plannedQuantity) return 'text-success-ink';
  if (inputQuantity > 0) return 'text-warning-ink';
  return 'text-muted-foreground';
}
