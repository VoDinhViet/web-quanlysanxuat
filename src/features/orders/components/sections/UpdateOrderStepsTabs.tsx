import type { LucideProps } from 'lucide-react';
import { Calculator, ClipboardList, ListChecks, Package } from 'lucide-react';
import type { ComponentType } from 'react';

import { WizardStepsTabs } from '@/components/shared/layouts/WizardStepsTabs';
import type { WizardStepNavItem } from '@/lib/wizard-steps';

export type UpdateOrderWizardStep =
  | 'info'
  | 'selectItems'
  | 'itemQuantities'
  | 'confirm';

type UpdateOrderStepItem = WizardStepNavItem<UpdateOrderWizardStep> & {
  label: string;
  icon: ComponentType<LucideProps>;
};

export const updateOrderStepItems: UpdateOrderStepItem[] = [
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
    nextLabel: 'Tiếp theo: Số lượng & giá',
  },
  {
    value: 'itemQuantities',
    label: '③ Số lượng & giá',
    icon: ListChecks,
    prevLabel: 'Quay lại',
    nextLabel: 'Tiếp theo: Xác nhận',
  },
  {
    value: 'confirm',
    label: '④ Xác nhận & tổng tiền',
    icon: Calculator,
    prevLabel: 'Quay lại',
  },
];

export function UpdateOrderStepsTabs() {
  return (
    <WizardStepsTabs
      steps={updateOrderStepItems.map((item) => ({
        value: item.value,
        label: item.label,
        icon: item.icon,
      }))}
    />
  );
}
