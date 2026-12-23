import type { LucideProps } from 'lucide-react';
import { ClipboardList, Factory, ListChecks } from 'lucide-react';
import type { ComponentType } from 'react';

import { WizardStepsTabs } from '@/components/shared/layouts/WizardStepsTabs';
import type { WizardStepNavItem } from '@/lib/wizard-steps';

export type CreateInventoryRequisitionWizardStep = 'source' | 'items' | 'info';

type CreateInventoryRequisitionStepItem =
  WizardStepNavItem<CreateInventoryRequisitionWizardStep> & {
    label: string;
    icon: ComponentType<LucideProps>;
  };

export const createInventoryRequisitionStepItems: CreateInventoryRequisitionStepItem[] =
  [
    {
      value: 'source',
      label: '① Nguồn lãnh',
      icon: Factory,
      nextLabel: 'Tiếp theo: Chọn vật tư',
    },
    {
      value: 'items',
      label: '② Chọn vật tư',
      icon: ListChecks,
      prevLabel: 'Quay lại',
      nextLabel: 'Tiếp theo: SL & thông tin',
    },
    {
      value: 'info',
      label: '③ SL & thông tin',
      icon: ClipboardList,
      prevLabel: 'Quay lại',
    },
  ];

type CreateInventoryRequisitionStepsTabsProps = {
  canGoToItems: boolean;
  canGoToInfo: boolean;
};

export function CreateInventoryRequisitionStepsTabs({
  canGoToItems,
  canGoToInfo,
}: CreateInventoryRequisitionStepsTabsProps) {
  return (
    <WizardStepsTabs
      steps={createInventoryRequisitionStepItems.map((item) => ({
        value: item.value,
        label: item.label,
        icon: item.icon,
        disabled:
          (item.value === 'items' && !canGoToItems) ||
          (item.value === 'info' && !canGoToInfo),
      }))}
    />
  );
}
