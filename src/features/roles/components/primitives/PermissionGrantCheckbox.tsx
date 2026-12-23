import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';

type PermissionGrantCheckboxProps = {
  checked: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  className?: string;
};

export function PermissionGrantCheckbox({
  checked,
  indeterminate = false,
  disabled,
  onCheckedChange,
  label,
  className,
}: PermissionGrantCheckboxProps) {
  return (
    <Checkbox
      checked={checked}
      indeterminate={indeterminate}
      disabled={disabled}
      onCheckedChange={onCheckedChange}
      aria-label={label}
      className={cn('size-4.5', className)}
    />
  );
}
