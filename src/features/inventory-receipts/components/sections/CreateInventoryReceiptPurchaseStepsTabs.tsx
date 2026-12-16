import type { IconProps } from '@solar-icons/react';
import { Box, CheckCircle, Eye } from '@solar-icons/react';
import type { ComponentType } from 'react';

import { TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import type { WizardStepNavItem } from '@/lib/wizard-steps';

export type InventoryReceiptPurchaseWizardStep = 'po' | 'preview' | 'items';

type StepItem = WizardStepNavItem<InventoryReceiptPurchaseWizardStep> & {
  label: string;
  icon: ComponentType<IconProps>;
};

export const stepItems: StepItem[] = [
  {
    value: 'po',
    label: '1. Chọn PO cần nhập',
    icon: Box,
    nextLabel: 'Tiếp theo: Xem trước đơn đặt hàng NCC',
  },
  {
    value: 'preview',
    label: '2. Xem trước đơn đặt hàng NCC',
    icon: Eye,
    prevLabel: 'Quay lại chọn PO',
    nextLabel: 'Tiếp theo: Nhập SL & Xác nhận',
  },
  {
    value: 'items',
    label: '3. Nhập SL & Xác nhận',
    icon: CheckCircle,
    prevLabel: 'Quay lại xem trước đơn đặt hàng NCC',
  },
];

type CreateInventoryReceiptPurchaseStepsTabsProps = {
  canGoToPreview: boolean;
  canGoToItems: boolean;
};

// Chỉ vẽ dải trigger — Tabs root (value/onValueChange) + TabsContent panel sống ở
// CreateInventoryReceiptPurchaseForm.tsx, cùng cách tách ProductDetailTabs.tsx ("Only the triggers
// — the panels live in the page"). 3 bước, mỗi bước có điều kiện riêng để mở khoá (xem
// CreateInventoryReceiptPurchaseForm.tsx's canGoToX). Bước ① luôn mở được để quay lại đổi PO.
export function CreateInventoryReceiptPurchaseStepsTabs({
  canGoToPreview,
  canGoToItems,
}: CreateInventoryReceiptPurchaseStepsTabsProps) {
  const disabledByStep: Record<InventoryReceiptPurchaseWizardStep, boolean> = {
    po: false,
    preview: !canGoToPreview,
    items: !canGoToItems,
  };

  return (
    <div className="border-b border-border">
      <TabsList
        variant="line"
        className="w-full justify-start gap-1 rounded-none p-0 group-data-horizontal/tabs:h-auto"
      >
        {stepItems.map((item) => {
          const disabled = disabledByStep[item.value];

          return (
            <TabsTrigger
              key={item.value}
              value={item.value}
              disabled={disabled}
              className={cn(
                'h-12 flex-none gap-2 rounded-none px-4 hover:bg-muted/40',
                'data-active:text-primary',
                'group-data-[variant=line]/tabs-list:data-active:bg-primary/5',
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
