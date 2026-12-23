import type { ComponentProps } from 'react';
import { useMemo, useState } from 'react';

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { cn } from '@/lib/utils';

export type ComboboxOption = {
  value: string;
  label: string;
};

type ComboboxFieldProps = Pick<
  ComponentProps<'input'>,
  'id' | 'placeholder' | 'disabled' | 'className'
> & {
  value: string | undefined;
  onValueChange: (value: string | undefined) => void;
  options: ComboboxOption[];
  onSearchChange: (query: string) => void;
  isPending?: boolean;
  initialOption?: ComboboxOption;
  emptyMessage?: string;
  label?: string;
  required?: boolean;
  onBlur?: () => void;
  isInvalid?: boolean;
  errors?: ComponentProps<typeof FieldError>['errors'];
};

export function ComboboxField({
  value,
  onValueChange,
  options,
  onSearchChange,
  isPending,
  initialOption,
  emptyMessage = 'Không tìm thấy kết quả',
  label,
  required,
  onBlur,
  isInvalid,
  errors,
  id,
  placeholder,
  disabled,
  className,
}: ComboboxFieldProps) {
  const [selectedOption, setSelectedOption] = useState<ComboboxOption | null>(
    initialOption ?? null,
  );

  const [prevValue, setPrevValue] = useState(value);
  const [prevInitialOption, setPrevInitialOption] = useState(initialOption);
  if (value !== prevValue || initialOption !== prevInitialOption) {
    setPrevValue(value);
    setPrevInitialOption(initialOption);

    if (!value) {
      setSelectedOption(null);
    } else if (
      selectedOption?.value !== value &&
      initialOption?.value === value
    ) {
      setSelectedOption(initialOption);
    }
  }

  const items = useMemo(() => {
    if (
      selectedOption &&
      !options.some((o) => o.value === selectedOption.value)
    ) {
      return [selectedOption, ...options];
    }

    return options;
  }, [options, selectedOption]);

  return (
    <Field data-invalid={isInvalid}>
      {label ? (
        <FieldLabel
          htmlFor={id}
          className="text-xs font-medium text-foreground"
        >
          {label}{' '}
          {required ? <span className="text-destructive">*</span> : null}
        </FieldLabel>
      ) : null}
      <Combobox
        items={items}
        value={selectedOption}
        onValueChange={(next) => {
          setSelectedOption(next);
          onValueChange(next?.value);
        }}
        onInputValueChange={(next) => onSearchChange(next)}
        isItemEqualToValue={(itemValue, current) =>
          itemValue.value === current.value
        }
      >
        <ComboboxInput
          id={id}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={isInvalid}
          onBlur={onBlur}
          showClear={Boolean(selectedOption) && !disabled}
          className={cn('w-full', className)}
        />
        <ComboboxContent>
          <ComboboxEmpty>
            {isPending ? 'Đang tìm...' : emptyMessage}
          </ComboboxEmpty>
          <ComboboxList>
            {items.map((option) => (
              <ComboboxItem key={option.value} value={option}>
                {option.label}
              </ComboboxItem>
            ))}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      {errors ? <FieldError errors={errors} /> : null}
    </Field>
  );
}
