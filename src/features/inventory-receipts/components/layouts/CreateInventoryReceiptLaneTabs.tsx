import type { IconProps } from '@solar-icons/react';
import { Box, Buildings2, Inbox } from '@solar-icons/react';
import type { ComponentType } from 'react';

import { TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { CreateInventoryReceiptLane } from '@/features/inventory-receipts/schemas/create-inventory-receipt-lane-search.schema';
import {
  InventoryReceiptType,
  inventoryReceiptTypeLabels,
} from '@/lib/types/inventory-receipt.type';

type LaneItem = {
  value: CreateInventoryReceiptLane;
  receiptType: InventoryReceiptType;
  icon: ComponentType<IconProps>;
};

// Tab labels are the backend's receipt-type names (`inventoryReceiptTypeLabels`), so a lane reads the
// same here as on the receipt list/detail.
const laneItems: LaneItem[] = [
  { value: 'po', receiptType: InventoryReceiptType.PURCHASE, icon: Box },
  {
    value: 'return',
    receiptType: InventoryReceiptType.RETURN,
    icon: Buildings2,
  },
  { value: 'other', receiptType: InventoryReceiptType.OTHER, icon: Inbox },
];

// Only the lane switch; the Tabs root and the panels live in CreateInventoryReceiptPage.tsx. A
// segmented control, not a line tab strip, so it does not read as a second row of wizard steps.
export function CreateInventoryReceiptLaneTabs() {
  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-3 sm:px-5">
      <span className="text-xs font-medium text-muted-foreground">
        Loại phiếu
      </span>
      <TabsList>
        {laneItems.map((item) => (
          <TabsTrigger
            key={item.value}
            value={item.value}
            className="gap-2 px-3 text-xs data-active:bg-primary data-active:text-primary-foreground dark:data-active:border-transparent dark:data-active:bg-primary dark:data-active:text-primary-foreground"
          >
            <item.icon className="size-3.5" />
            {inventoryReceiptTypeLabels[item.receiptType]}
          </TabsTrigger>
        ))}
      </TabsList>
    </div>
  );
}
