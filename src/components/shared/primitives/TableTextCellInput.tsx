import { useState } from 'react';

import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type TableTextCellInputProps = {
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  id?: string;
  maxLength?: number;
  'aria-label'?: string;
  className?: string;
};

export function TableTextCellInput({
  value,
  onValueChange,
  disabled,
  placeholder,
  id,
  maxLength,
  'aria-label': ariaLabel,
  className,
}: TableTextCellInputProps) {
  const [localValue, setLocalValue] = useState(value);
  const [syncedValue, setSyncedValue] = useState(value);
  if (value !== syncedValue) {
    setSyncedValue(value);
    setLocalValue(value);
  }

  return (
    <Input
      id={id}
      className={cn('h-8 bg-card text-xs', className)}
      placeholder={placeholder}
      maxLength={maxLength}
      aria-label={ariaLabel}
      value={localValue}
      disabled={disabled}
      onChange={(event) => setLocalValue(event.target.value)}
      onBlur={() => onValueChange(localValue)}
    />
  );
}
