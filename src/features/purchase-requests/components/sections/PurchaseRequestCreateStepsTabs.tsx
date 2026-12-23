import type { LucideProps } from 'lucide-react';
import { ClipboardList, Package } from 'lucide-react';
import type { ComponentType } from 'react';

import { TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import type { WizardStepNavItem } from '@/lib/wizard-steps';

export type PurchaseRequestCreateWizardStep = 'supplies' | 'quantities';

type PurchaseRequestCreateStepItem =
  WizardStepNavItem<PurchaseRequestCreateWizardStep> & {
    label: string;
    icon: ComponentType<LucideProps>;
  };

export const purchaseRequestCreateStepItems: PurchaseRequestCreateStepItem[] = [
  {
    value: 'supplies',
    label: '1. Chọn vật tư',
    icon: Package,
    nextLabel: 'Tiếp tục: nhập số lượng',
  },
  {
    value: 'quantities',
    label: '2. Số lượng & thông tin',
    icon: ClipboardList,
    prevLabel: 'Quay lại chọn vật tư',
  },
];

type PurchaseRequestCreateStepsTabsProps = {
  canGoToQuantities: boolean;
};

export function PurchaseRequestCreateStepsTabs({
  canGoToQuantities,
}: PurchaseRequestCreateStepsTabsProps) {
  return (
    <div className="border-b border-border">
      <TabsList
        variant="line"
        className="w-full justify-start gap-1 rounded-none p-0 group-data-horizontal/tabs:h-auto"
      >
        {purchaseRequestCreateStepItems.map((item) => {
          const disabled = item.value === 'quantities' && !canGoToQuantities;

          return (
            <TabsTrigger
              key={item.value}
              value={item.value}
              disabled={disabled}
              className={cn(
                'h-12 flex-none gap-2 rounded-none px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground',
                'data-selected:bg-primary/5 data-selected:text-primary',
                'group-data-[variant=line]/tabs-list:data-selected:bg-primary/5',
                'data-selected:hover:bg-muted',
                'after:bg-primary group-data-horizontal/tabs:after:-bottom-px group-data-horizontal/tabs:after:h-0.5',
                disabled && 'cursor-not-allowed opacity-60',
              )}
            >
              <item.icon className="size-3.5" />
              {item.label}
            </TabsTrigger>
          );
        })}
      </TabsList>
    </div>
  );
}
