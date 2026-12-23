import type { IconProps } from '@solar-icons/react';
import { Box, TagPrice } from '@solar-icons/react';
import type { ComponentType } from 'react';

import { TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import type { WizardStepNavItem } from '@/lib/wizard-steps';

export type CreateQuotationWizardStep = 'items' | 'suppliers';

type CreateQuotationStepItem = WizardStepNavItem<CreateQuotationWizardStep> & {
  label: string;
  icon: ComponentType<IconProps>;
};

export const createQuotationStepItems: CreateQuotationStepItem[] = [
  {
    value: 'items',
    label: '1. Chọn vật tư',
    icon: Box,
    nextLabel: 'Tiếp theo: Khai báo NCC & báo giá',
  },
  {
    value: 'suppliers',
    label: '2. Khai báo NCC & báo giá',
    icon: TagPrice,
    prevLabel: 'Quay lại chọn vật tư',
  },
];

type CreateQuotationStepsTabsProps = {
  canGoToSuppliers: boolean;
};

export function CreateQuotationStepsTabs({
  canGoToSuppliers,
}: CreateQuotationStepsTabsProps) {
  return (
    <div className="border-b border-border">
      <TabsList
        variant="line"
        className="w-full justify-start gap-1 rounded-none p-0 group-data-horizontal/tabs:h-auto"
      >
        {createQuotationStepItems.map((item) => {
          const disabled = item.value === 'suppliers' && !canGoToSuppliers;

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
