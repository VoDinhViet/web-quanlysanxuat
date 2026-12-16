import type { IconProps } from '@solar-icons/react';
import { Box, ClipboardList, LayersMinimalistic } from '@solar-icons/react';
import { Lock } from 'lucide-react';
import type { ComponentType } from 'react';
import { Fragment } from 'react';

import { TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { BomItemDetailTab } from '@/features/products/schemas/bom-item-detail-search.schema';
import { cn } from '@/lib/utils';

type BomItemDetailTabItem = {
  value: BomItemDetailTab;
  label: string;
  icon: ComponentType<IconProps>;
};

const bomItemDetailTabItems: BomItemDetailTabItem[] = [
  { value: 'info', label: 'Thông tin chung', icon: LayersMinimalistic },
  { value: 'supplies', label: 'Vật tư', icon: Box },
  { value: 'operations', label: 'Công đoạn', icon: ClipboardList },
];

type BomItemDetailTabsProps = {
  // Tab "Vật tư" khoá khi hạng mục còn cấu trúc con (COMPONENT) bên dưới — chỉ cấp cuối cùng mới
  // gắn được vật tư trực tiếp, xem canAddSupplies ở BomItemDetailScreen.
  lockedTabs?: BomItemDetailTab[];
  lockedHint?: string;
};

// Only the triggers — the panels live in the page so the page owns the
// two-column grid that each panel shares with the sidebar. Same strip as
// ProductDetailTabs, including the locked-tab/tooltip treatment.
export function BomItemDetailTabs({
  lockedTabs = [],
  lockedHint,
}: BomItemDetailTabsProps) {
  return (
    <div className="border-b border-border print:hidden">
      {/* `group-data-horizontal/tabs:h-auto`, not plain `h-auto`: the list's cva
          base pins the height with that same variant chain, and tailwind-merge
          only dedupes when the chains match — otherwise the list stays 36px
          while the 48px triggers overflow it, leaving the active indicator
          stranded below the border. */}
      <TabsList
        variant="line"
        className="w-full justify-start gap-1 rounded-none p-0 group-data-horizontal/tabs:h-auto"
      >
        {bomItemDetailTabItems.map((item) => {
          const isLocked = lockedTabs.includes(item.value);

          const trigger = (
            <TabsTrigger
              value={item.value}
              disabled={isLocked}
              className={cn(
                'h-12 flex-none gap-2 rounded-none px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground',
                // Every override below has to repeat the primitive's own
                // variant chain verbatim — tailwind-merge only dedupes classes
                // whose chains match exactly. The primitive sets the selected
                // background twice: a plain `data-selected:bg-background` and a
                // line-variant-scoped `group-data-[variant=line]/tabs-list:
                // data-selected:bg-transparent` that wins for this list
                // (variant="line"). Both chains have to be matched here, or
                // the second one silently keeps the background transparent
                // regardless of what the first override says.
                'data-selected:bg-primary/5 data-selected:text-primary',
                'group-data-[variant=line]/tabs-list:data-selected:bg-primary/5',
                // Hovering the selected tab: without this, `hover:bg-muted/40`
                // above and the selected tint are equal-specificity single-variant
                // rules, so which one paints is generation-order luck. This
                // compound variant is strictly more specific than either,
                // so the selected tint reliably wins over the neutral hover.
                'data-selected:hover:bg-muted',
                // Indicator: the primitive parks it at `bottom-[-5px]`, sized
                // for the list's default `p-[3px]`. This list is `p-0`, so drop
                // it to -1px — the 2px bar then covers the wrapper's 1px bottom
                // border instead of stacking on top of it.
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

          // A disabled trigger swallows pointer events, so the tooltip
          // hangs off a wrapper rather than the trigger itself.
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
