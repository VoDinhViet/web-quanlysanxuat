import type { LucideProps } from 'lucide-react';
import { Calculator, ClipboardList, Package } from 'lucide-react';
import type { ComponentType } from 'react';

import { WizardStepsTabs } from '@/components/shared/layouts/WizardStepsTabs';
import type { WizardStepNavItem } from '@/lib/wizard-steps';

export type CreateOrderWizardStep = 'info' | 'selectItems' | 'confirm';

type CreateOrderStepItem = WizardStepNavItem<CreateOrderWizardStep> & {
  label: string;
  icon: ComponentType<LucideProps>;
};

export const createOrderStepItems: CreateOrderStepItem[] = [
  {
    value: 'info',
    label: '① Thông tin chung',
    icon: ClipboardList,
    nextLabel: 'Tiếp theo: Chọn sản phẩm',
  },
  {
    value: 'selectItems',
    label: '② Chọn sản phẩm',
    icon: Package,
    prevLabel: 'Quay lại',
    nextLabel: 'Tiếp theo: Số lượng, giá & xác nhận',
  },
  {
    value: 'confirm',
    label: '③ Số lượng, giá & xác nhận',
    icon: Calculator,
    prevLabel: 'Quay lại',
  },
];

type CreateOrderStepsTabsProps = {
  canGoToSelectItems: boolean;
};

export function CreateOrderStepsTabs({
  canGoToSelectItems,
}: CreateOrderStepsTabsProps) {
  return (
    <WizardStepsTabs
      steps={createOrderStepItems.map((item) => ({
        value: item.value,
        label: item.label,
        icon: item.icon,
        disabled: item.value !== 'info' && !canGoToSelectItems,
      }))}
    />
  );
}
