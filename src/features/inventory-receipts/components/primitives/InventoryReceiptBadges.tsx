import type { IconProps } from '@solar-icons/react';
import { Bolt, Box } from '@solar-icons/react';
import type { ComponentType } from 'react';

import { Badge } from '@/components/ui/badge';
import type {
  InventoryReceiptItemType,
  InventoryReceiptStatus,
  ReceiptBillingStatus,
} from '@/lib/types/inventory-receipt.type';
import {
  inventoryReceiptItemTypeLabels,
  inventoryReceiptStatusLabels,
  ReceiptStockKind,
  receiptBillingStatusLabels,
} from '@/lib/types/inventory-receipt.type';
import { cn } from '@/lib/utils';

type BadgeStyle = {
  badge: string;
  dot: string;
};

export const inventoryReceiptStatusStyles: Record<
  InventoryReceiptStatus,
  BadgeStyle
> = {
  DRAFT: {
    badge: 'border-dashed bg-transparent text-muted-foreground',
    dot: 'bg-muted-foreground/60',
  },
  PENDING_RECEIPT: {
    badge: 'bg-info-soft text-info-ink',
    dot: 'bg-blue-500 dark:bg-blue-400',
  },
  PENDING_IQC: {
    badge: 'bg-warning-soft text-warning-ink',
    dot: 'bg-amber-500 dark:bg-amber-400',
  },
  IQC_COMPLETED: {
    badge: 'bg-info-soft text-info-ink',
    dot: 'bg-sky-500 dark:bg-sky-400',
  },
  POSTED: {
    badge: 'bg-success/10 text-success',
    dot: 'bg-success',
  },
  CANCELLED: {
    badge: 'bg-destructive/10 text-destructive',
    dot: 'bg-destructive',
  },
};

type InventoryReceiptStatusBadgeProps = {
  status: InventoryReceiptStatus;
  className?: string;
};

export function InventoryReceiptStatusBadge({
  status,
  className,
}: InventoryReceiptStatusBadgeProps) {
  const { badge, dot } = inventoryReceiptStatusStyles[status];

  return (
    <Badge variant="outline" className={cn(badge, className)}>
      <span className={cn('size-1.5 rounded-full', dot)} />
      {inventoryReceiptStatusLabels[status]}
    </Badge>
  );
}

type ItemTypeBadgeStyle = {
  badge: string;
  icon: ComponentType<IconProps>;
};

// Màu/icon copy nguyên từ ProductBadges.tsx (SUPPLY/FG type badges) để đồng nhất toàn app cho cùng 1
// khái niệm.
export const inventoryReceiptItemTypeStyles: Record<
  InventoryReceiptItemType,
  ItemTypeBadgeStyle
> = {
  SUPPLY: { badge: 'bg-info/10 text-info', icon: Bolt },
  FG: { badge: 'bg-primary/10 text-primary', icon: Box },
};

type InventoryReceiptItemTypeBadgeProps = {
  stockKind: ReceiptStockKind;
  className?: string;
};

// What kind of goods a receipt holds (supplies or finished goods), by `stockKind`. Who supplies
// them is a separate axis: `suppliedBy`, shown by PartnerSuppliedBadge.
export function InventoryReceiptItemTypeBadge({
  stockKind,
  className,
}: InventoryReceiptItemTypeBadgeProps) {
  const itemType =
    stockKind === ReceiptStockKind.FINISHED_GOODS ? 'FG' : 'SUPPLY';
  const { badge, icon: Icon } = inventoryReceiptItemTypeStyles[itemType];

  return (
    <Badge variant="outline" className={cn(badge, className)}>
      <Icon />
      {inventoryReceiptItemTypeLabels[itemType]}
    </Badge>
  );
}

const receiptBillingStatusStyles: Record<ReceiptBillingStatus, string> = {
  UNBILLED: 'border-dashed bg-transparent text-muted-foreground',
  PARTIALLY_BILLED: 'bg-warning-soft text-warning-ink',
  BILLED: 'bg-info-soft text-info-ink',
  PAID: 'bg-success/10 text-success',
};

type ReceiptBillingStatusBadgeProps = {
  status: ReceiptBillingStatus;
};

export function ReceiptBillingStatusBadge({
  status,
}: ReceiptBillingStatusBadgeProps) {
  return (
    <Badge variant="outline" className={receiptBillingStatusStyles[status]}>
      {receiptBillingStatusLabels[status]}
    </Badge>
  );
}
