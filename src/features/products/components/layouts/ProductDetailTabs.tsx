import type { IconProps } from '@solar-icons/react';
import { Box, ClipboardList, Layers, Widget } from '@solar-icons/react';
import { Lock } from 'lucide-react';
import type { ComponentType } from 'react';
import { Fragment } from 'react';

import { TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { ProductDetailTab } from '@/features/products/schemas/product-detail-search.schema';
import { cn } from '@/lib/utils';

type ProductDetailTabItem = {
  value: ProductDetailTab;
  label: string;
  icon: ComponentType<IconProps>;
};

const productDetailTabItems: ProductDetailTabItem[] = [
  { value: 'info', label: 'Thông tin sản phẩm', icon: Box },
  { value: 'boms', label: 'Cấu trúc & Công đoạn', icon: Layers },
  {
    value: 'supplies',
    label: 'Thành phần vật tư',
    icon: ClipboardList,
  },
  { value: 'used-in', label: 'Đang dùng trong', icon: Widget },
];

type ProductDetailTabsProps = {
  lockedTabs?: ProductDetailTab[];
  lockedHint?: string;
};

export function ProductDetailTabs({
  lockedTabs = [],
  lockedHint,
}: ProductDetailTabsProps) {
  return (
    <div className="border-b border-border print:hidden">
      <TabsList
        variant="line"
        className="w-full justify-start gap-1 rounded-none p-0 group-data-horizontal/tabs:h-auto"
      >
        {productDetailTabItems.map((item) => {
          const isLocked = lockedTabs.includes(item.value);

          const trigger = (
            <TabsTrigger
              value={item.value}
              disabled={isLocked}
              className={cn(
                'h-12 flex-none gap-2 rounded-none px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground',
                'data-selected:bg-primary/5 data-selected:text-primary',
                'group-data-[variant=line]/tabs-list:data-selected:bg-primary/5',
                'data-selected:hover:bg-muted',
                'after:bg-primary group-data-horizontal/tabs:after:-bottom-px group-data-horizontal/tabs:after:h-0.5',
                isLocked && 'cursor-not-allowed opacity-60',
              )}
            >
              {isLocked ? (
                <Lock className="size-3.5" />
              ) : (
                <item.icon className="size-3.5" />
              )}
              {item.label}
            </TabsTrigger>
          );

          if (!isLocked || !lockedHint) {
            return <Fragment key={item.value}>{trigger}</Fragment>;
          }

          return (
            <Tooltip key={item.value}>
              <TooltipTrigger
                render={<span className="flex">{trigger}</span>}
              />
              <TooltipContent>{lockedHint}</TooltipContent>
            </Tooltip>
          );
        })}
      </TabsList>
    </div>
  );
}
