import { AddCircle, CheckCircle } from '@solar-icons/react';

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

type SpecialPermissionChipProps = {
  label: string;
  description?: string | null;
  checked: boolean;
  disabled?: boolean;
  onCheckedChange: (checked: boolean) => void;
};

export function SpecialPermissionChip({
  label,
  description,
  checked,
  disabled,
  onCheckedChange,
}: SpecialPermissionChipProps) {
  const chip = (
    <button
      type="button"
      aria-pressed={checked}
      aria-label={description ? `${label}. ${description}` : label}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors select-none',
        checked
          ? 'border-primary/30 bg-primary/10 text-primary'
          : 'border-border bg-muted/40 text-muted-foreground hover:border-border hover:text-foreground',
        disabled && 'cursor-not-allowed opacity-50',
      )}
    >
      {checked ? (
        <CheckCircle className="size-3.5" />
      ) : (
        <AddCircle className="size-3.5" />
      )}
      {label}
    </button>
  );

  if (!description) {
    return chip;
  }

  return (
    <Tooltip>
      <TooltipTrigger render={chip} />
      <TooltipContent>{description}</TooltipContent>
    </Tooltip>
  );
}
