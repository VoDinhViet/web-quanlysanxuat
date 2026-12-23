import type { LucideProps } from 'lucide-react';
import { Box, CheckCircle2, ListChecks } from 'lucide-react';
import type { ComponentType } from 'react';

import { TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

export type CreateOutsourcingOrderWizardTab = 'picker' | 'items' | 'confirm';

type WizardTab = {
  value: CreateOutsourcingOrderWizardTab;
  label: string;
  icon: ComponentType<LucideProps>;
};

export const wizardTabs: WizardTab[] = [
  { value: 'picker', label: '1. Chọn chi tiết cần gia công', icon: Box },
  { value: 'items', label: '2. Số lượng & thông tin phiếu', icon: ListChecks },
  { value: 'confirm', label: '3. Xác nhận & tạo phiếu', icon: CheckCircle2 },
];

type CreateOutsourcingOrderTabsProps = {
  canGoToItems: boolean;
  canGoToConfirm: boolean;
};

export function CreateOutsourcingOrderTabs({
  canGoToItems,
  canGoToConfirm,
}: CreateOutsourcingOrderTabsProps) {
  const disabledByTab: Record<CreateOutsourcingOrderWizardTab, boolean> = {
    picker: false,
    items: !canGoToItems,
    confirm: !canGoToConfirm,
  };

  return (
    <div className="border-b border-border">
      <TabsList
        variant="line"
        className="w-full justify-start gap-1 rounded-none p-0 group-data-horizontal/tabs:h-auto"
      >
        {wizardTabs.map((item) => {
          const disabled = disabledByTab[item.value];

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
