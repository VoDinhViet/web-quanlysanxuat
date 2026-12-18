import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { SuppliedByParty } from '@/lib/types/bom-line.type';
import { suppliedByPartyLabels } from '@/lib/types/bom-line.type';
import { buildOptionsFromLabels, cn } from '@/lib/utils';

const suppliedByOptions = buildOptionsFromLabels(suppliedByPartyLabels);

type SuppliedBySelectProps = {
  value: SuppliedByParty;
  onValueChange: (suppliedBy: SuppliedByParty) => void;
  disabled?: boolean;
  className?: string;
  id?: string;
  'aria-label'?: string;
};

// Picks who provides a supply line: bought by the company or supplied by the customer.
export function SuppliedBySelect({
  value,
  onValueChange,
  disabled,
  className,
  id,
  'aria-label': ariaLabel,
}: SuppliedBySelectProps) {
  return (
    <Select
      items={suppliedByOptions}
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
        {suppliedByOptions.map((option) => (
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
