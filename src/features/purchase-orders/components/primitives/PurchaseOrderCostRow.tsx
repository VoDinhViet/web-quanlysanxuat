import type { ReactNode } from 'react';

type SuffixedInputProps = {
  suffix: string;
  children: ReactNode;
};

export function SuffixedInput({ suffix, children }: SuffixedInputProps) {
  return (
    <div className="relative w-44">
      {children}
      <span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-xs font-medium text-muted-foreground">
        {suffix}
      </span>
    </div>
  );
}

type CostRowProps = {
  label: string;
  children: ReactNode;
};

export function CostRow({ label, children }: CostRowProps) {
  return (
    <div className="flex min-h-8 items-center justify-between gap-3 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium text-foreground tabular-nums">
        {children}
      </dd>
    </div>
  );
}
