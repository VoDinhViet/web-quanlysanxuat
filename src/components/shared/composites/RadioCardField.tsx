import { Radio } from '@base-ui/react/radio';
import type { IconProps } from '@solar-icons/react';
import type { AnyFieldApi } from '@tanstack/react-form';
import { Check } from 'lucide-react';
import type { ComponentType } from 'react';
import { RadioGroup } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';

export type RadioCardOption<TValue extends string> = {
  value: TValue;
  label: string;
  description: string;
  icon: ComponentType<IconProps>;
  activeClassName: string;
  chipClassName: string;
  badgeClassName: string;
};

type RadioCardFieldProps<TValue extends string> = {
  field: AnyFieldApi;
  options: RadioCardOption<TValue>[];
  disabled?: boolean;
  columns?: 2 | 3;
};

export function RadioCardField<TValue extends string>({
  field,
  options,
  disabled,
  columns = 2,
}: RadioCardFieldProps<TValue>) {
  return (
    <RadioGroup
      value={field.state.value}
      onValueChange={(value) => field.handleChange(value)}
      disabled={disabled}
      className={cn(
        'grid gap-3',
        columns === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2',
      )}
    >
      {options.map((option) => {
        const Icon = option.icon;
        const isChecked = field.state.value === option.value;

        return (
          <Radio.Root
            key={option.value}
            value={option.value}
            className={cn(
              'relative cursor-pointer rounded-xl border-2 border-border bg-card p-4 text-start transition-colors hover:border-foreground/25 data-disabled:cursor-not-allowed data-disabled:opacity-50',
              isChecked && option.activeClassName,
            )}
          >
            <div className="flex items-start gap-3 pr-5">
              <div
                className={cn(
                  'flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-colors',
                  isChecked && option.chipClassName,
                )}
              >
                <Icon className="size-4" />
              </div>
              <div className="space-y-0.5 pt-0.5">
                <p className="text-sm font-medium text-foreground">
                  {option.label}
                </p>
                <p className="text-xs text-muted-foreground">
                  {option.description}
                </p>
              </div>
            </div>

            {isChecked ? (
              <span
                className={cn(
                  'absolute top-3 right-3 flex size-5 items-center justify-center rounded-full',
                  option.badgeClassName,
                )}
              >
                <Check className="size-3" strokeWidth={3} />
              </span>
            ) : null}
          </Radio.Root>
        );
      })}
    </RadioGroup>
  );
}
