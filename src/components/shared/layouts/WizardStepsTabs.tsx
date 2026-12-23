import type { LucideProps } from 'lucide-react';
import type { ComponentType } from 'react';

import { TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

type WizardStepTab = {
  value: string;
  label: string;
  icon: ComponentType<LucideProps>;
  disabled?: boolean;
};

type WizardStepsTabsProps = {
  steps: WizardStepTab[];
  className?: string;
};

export function WizardStepsTabs({ steps, className }: WizardStepsTabsProps) {
  return (
    <div className={cn('border-b border-border', className)}>
      <TabsList
        variant="line"
        className="w-full justify-start gap-1 rounded-none p-0 group-data-horizontal/tabs:h-auto"
      >
        {steps.map((step) => (
          <TabsTrigger
            key={step.value}
            value={step.value}
            disabled={step.disabled}
            className={cn(
              'h-12 flex-none gap-2 rounded-none px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground',
              'data-selected:bg-primary/5 data-selected:text-primary',
              'group-data-[variant=line]/tabs-list:data-selected:bg-primary/5',
              'data-selected:hover:bg-muted',
              'after:bg-primary group-data-horizontal/tabs:after:-bottom-px group-data-horizontal/tabs:after:h-0.5',
              step.disabled && 'cursor-not-allowed opacity-60',
            )}
          >
            <step.icon className="size-3.5" />
            {step.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </div>
  );
}
