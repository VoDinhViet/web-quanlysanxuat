import type { IconProps } from '@solar-icons/react';
import {
  Bill,
  BillList,
  Box,
  CartLarge2,
  DocumentAdd,
  Export,
  InboxIn,
  InboxOut,
  Settings,
} from '@solar-icons/react';
import type { ComponentType } from 'react';
import { RoutePermissionGate } from '@/components/shared/primitives/RoutePermissionGate';
import { LinkButton } from '@/components/ui/button';
import type { ManageRoutePath } from '@/lib/route-permissions';

type QuickAction = {
  label: string;
  icon: ComponentType<IconProps>;
  to: ManageRoutePath;
};

const tileClassName =
  'h-auto flex-col gap-1.5 px-2 py-4 text-center text-xs whitespace-normal';

const quickActions: QuickAction[] = [
  {
    label: 'Quản lý Job',
    icon: Settings,
    to: '/manage/production-jobs',
  },
  {
    label: 'Tạo DO',
    icon: InboxOut,
    to: '/manage/outbound-orders/create',
  },
  {
    label: 'Tạo NCR',
    icon: DocumentAdd,
    to: '/manage/ncrs/create',
  },
  {
    label: 'Đề xuất mua',
    icon: CartLarge2,
    to: '/manage/purchase-requests/create',
  },
  {
    label: 'Nhập OS về',
    icon: InboxIn,
    to: '/manage/outsourcing-receipts/create',
  },
  {
    label: 'Nhập kho vật tư',
    icon: Box,
    to: '/manage/inventory-receipts/create-receipt',
  },
  {
    label: 'Xuất kho vật tư',
    icon: Export,
    to: '/manage/inventory-issues',
  },
  {
    label: 'Báo giá (RFQ)',
    icon: BillList,
    to: '/manage/purchase-quotations/create',
  },
  {
    label: 'PO mua hàng',
    icon: Bill,
    to: '/manage/purchase-orders',
  },
];

export function ManageQuickActions() {
  return (
    <div className="grid grid-cols-3 gap-3">
      {quickActions.map((action) => (
        <RoutePermissionGate key={action.label} route={action.to}>
          <LinkButton
            to={action.to}
            variant="outline"
            className={tileClassName}
          >
            <action.icon className="size-6 text-primary" />
            <span>{action.label}</span>
          </LinkButton>
        </RoutePermissionGate>
      ))}
    </div>
  );
}
