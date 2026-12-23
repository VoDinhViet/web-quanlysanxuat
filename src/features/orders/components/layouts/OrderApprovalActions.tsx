import { CheckCircle, CloseCircle, SendSquare } from '@solar-icons/react';

import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { Button } from '@/components/ui/button';
import { ApproveOrderDialog } from '@/features/orders/components/composites/ApproveOrderDialog';
import { RejectOrderDialog } from '@/features/orders/components/composites/RejectOrderDialog';
import { ReqOrderApprovalDialog } from '@/features/orders/components/composites/ReqOrderApprovalDialog';
import type { OrderDetail } from '@/lib/types/order.type';
import { OrderStatus } from '@/lib/types/order.type';

type OrderApprovalActionsProps = {
  order: OrderDetail;
};

export function OrderApprovalActions({ order }: OrderApprovalActionsProps) {
  if (
    order.status === OrderStatus.DRAFT ||
    order.status === OrderStatus.REJECTED
  ) {
    return (
      <PermissionGate permission="orders:update">
        <ReqOrderApprovalDialog
          order={order}
          trigger={
            <Button type="button">
              <SendSquare className="size-4" />
              Gửi duyệt
            </Button>
          }
        />
      </PermissionGate>
    );
  }

  if (order.status === OrderStatus.PENDING_CONFIRMATION) {
    return (
      <PermissionGate permission="orders:approve">
        <div className="flex items-center gap-2">
          <RejectOrderDialog
            order={order}
            trigger={
              <Button
                type="button"
                variant="outline"
                className="border-destructive/40 text-destructive"
              >
                <CloseCircle className="size-4" />
                Từ chối
              </Button>
            }
          />
          <ApproveOrderDialog
            order={order}
            trigger={
              <Button type="button">
                <CheckCircle className="size-4" />
                Duyệt
              </Button>
            }
          />
        </div>
      </PermissionGate>
    );
  }

  return null;
}
