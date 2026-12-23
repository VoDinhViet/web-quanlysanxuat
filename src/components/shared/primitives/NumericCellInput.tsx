import type { FocusEventHandler } from 'react';
import { useState } from 'react';
import { NumericFormat } from 'react-number-format';

import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type NumericCellInputProps = {
  value: number | undefined;
  onValueChange: (value: number | undefined) => void;
  disabled?: boolean;
  placeholder?: string;
  min?: number;
  max?: number;
  decimalScale?: number;
  className?: string;
  'aria-label'?: string;
  'aria-invalid'?: boolean;
  onFocus?: FocusEventHandler<HTMLInputElement>;
};

export function NumericCellInput({
  value,
  onValueChange,
  disabled,
  placeholder,
  min,
  max,
  decimalScale = 4,
  className,
  'aria-label': ariaLabel,
  'aria-invalid': ariaInvalid,
  onFocus,
}: NumericCellInputProps) {
  const [localValue, setLocalValue] = useState(value);
  const [syncedValue, setSyncedValue] = useState(value);
  if (value !== syncedValue) {
    setSyncedValue(value);
    setLocalValue(value);
  }

  const commit = () => {
    let committed = localValue;
    if (min !== undefined && committed !== undefined && committed < min) {
      committed = min;
    }
    if (max !== undefined && committed !== undefined && committed > max) {
      committed = max;
    }
    if (committed !== localValue) setLocalValue(committed);
    onValueChange(committed);
  };

  return (
    <NumericFormat
      customInput={Input}
      className={cn('h-8 w-full bg-card text-xs', className)}
      value={localValue ?? ''}
      thousandSeparator="."
      decimalSeparator=","
      decimalScale={decimalScale}
      allowNegative={false}
      isAllowed={(values) => {
        const { floatValue } = values;
        if (floatValue === undefined) return true;
        if (max !== undefined && floatValue > max) return false;
        return true;
      }}
      placeholder={placeholder}
      aria-label={ariaLabel}
      aria-invalid={ariaInvalid}
      onValueChange={(values) => setLocalValue(values.floatValue)}
      onBlur={commit}
      onFocus={onFocus}
      disabled={disabled}
    />
  );
}
