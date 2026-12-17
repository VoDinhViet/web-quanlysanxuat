import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { ProductOperation } from '@/lib/types/operation.type';
import { cn } from '@/lib/utils';

type ProductOperationSelectProps = {
  productOperations: ProductOperation[];
  // '' means "Chưa gán công đoạn".
  value: string;
  onValueChange: (productOperationId: string) => void;
  disabled?: boolean;
  className?: string;
  id?: string;
  'aria-label'?: string;
};

// Picks the product's own step where a BOM line is used, numbered in run order.
export function ProductOperationSelect({
  productOperations,
  value,
  onValueChange,
  disabled,
  className,
  id,
  'aria-label': ariaLabel,
}: ProductOperationSelectProps) {
  const options = [
    { value: '', label: 'Chưa gán công đoạn' },
    ...productOperations.map((productOperation, index) => ({
      value: productOperation.id,
      label: `${index + 1}. ${productOperation.operation.name}`,
    })),
  ];

  return (
    <Select
      items={options}
      value={value}
      onValueChange={(nextValue) =>
        nextValue !== null && onValueChange(nextValue)
      }
      disabled={disabled}
    >
      <SelectTrigger
        id={id}
        aria-label={ariaLabel}
        className={cn('h-9 w-full bg-card text-xs', className)}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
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
  );
}
