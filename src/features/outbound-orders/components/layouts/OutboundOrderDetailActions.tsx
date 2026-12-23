import {
  CheckCircle,
  CloseCircle,
  PenNewSquare,
  SendSquare,
} from '@solar-icons/react';

import { useServerFn } from '@tanstack/react-start';
import { PdfExportActions } from '@/components/shared/composites/PdfExportActions';
import { DisabledAction } from '@/components/shared/primitives/DisabledAction';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { Button, LinkButton } from '@/components/ui/button';
import { exportOutboundOrderPdf } from '@/features/outbound-orders/api/server-functions/export-outbound-order-pdf.api';
import { OutboundOrderApproveDialog } from '@/features/outbound-orders/components/composites/OutboundOrderApproveDialog';
import { OutboundOrderCancelDialog } from '@/features/outbound-orders/components/composites/OutboundOrderCancelDialog';
import { OutboundOrderRejectDialog } from '@/features/outbound-orders/components/composites/OutboundOrderRejectDialog';
import { OutboundOrderSendDialog } from '@/features/outbound-orders/components/composites/OutboundOrderSendDialog';
import type { OutboundOrderDetail } from '@/lib/types/outbound-order.type';
import {
  canUpdateOutboundOrder,
  OutboundOrderStatus,
} from '@/lib/types/outbound-order.type';

type OutboundOrderDetailActionsProps = {
  order: OutboundOrderDetail;
};

function getBlockedNotice(status: OutboundOrderStatus) {
  if (status === OutboundOrderStatus.PENDING_APPROVAL) {
    return {
      title: 'Chưa duyệt được',
      permission: 'outbound:approve',
    } as const;
  }
  return {
    title: 'Chưa gửi duyệt được',
    permission: 'outbound:update',
  } as const;
}

export function OutboundOrderDetailActions({
  order,
}: OutboundOrderDetailActionsProps) {
  const exportOutboundOrderPdfFn = useServerFn(exportOutboundOrderPdf);
  const { status, blockedReason } = order;
  const blockedNotice = getBlockedNotice(status);

  return (
    <div className="flex flex-wrap items-center gap-2">
      {canUpdateOutboundOrder(status) && (
        <PermissionGate permission="outbound:update">
          <LinkButton
            to="/manage/outbound-orders/$outboundOrderId"
            params={{ outboundOrderId: order.id }}
            search={{ mode: 'edit' }}
            variant="outline"
          >
            <PenNewSquare className="size-4" />
            Sửa
          </LinkButton>
        </PermissionGate>
      )}

      {(status === OutboundOrderStatus.DRAFT ||
        status === OutboundOrderStatus.REJECTED) && (
        <PermissionGate permission="outbound:update">
          {blockedReason ? (
            <DisabledAction
              label="Gửi duyệt DO"
              hint={blockedReason}
              size="default"
            >
              <SendSquare className="size-4" />
              Gửi duyệt DO
            </DisabledAction>
          ) : (
            <OutboundOrderSendDialog
              order={order}
              trigger={
                <Button type="button">
                  <SendSquare className="size-4" />
                  Gửi duyệt DO
                </Button>
              }
            />
          )}
        </PermissionGate>
      )}

      {(status === OutboundOrderStatus.DRAFT ||
        status === OutboundOrderStatus.PENDING_APPROVAL ||
        status === OutboundOrderStatus.PENDING_DELIVERY) && (
        <PermissionGate permission="outbound:update">
          <OutboundOrderCancelDialog
            order={order}
            trigger={
              <Button type="button" variant="outline">
                <CloseCircle className="size-4" />
                Hủy đơn DO
              </Button>
            }
          />
        </PermissionGate>
      )}

      {status === OutboundOrderStatus.PENDING_APPROVAL && (
        <PermissionGate permission="outbound:approve">
          <OutboundOrderRejectDialog
            order={order}
            trigger={
              <Button type="button" variant="outline">
                <CloseCircle className="size-4" />
                Từ chối
              </Button>
            }
          />
          {blockedReason ? (
            <DisabledAction label="Duyệt" hint={blockedReason} size="default">
              <CheckCircle className="size-4" />
              Duyệt
            </DisabledAction>
          ) : (
            <OutboundOrderApproveDialog
              order={order}
              trigger={
                <Button type="button">
                  <CheckCircle className="size-4" />
                  Duyệt
                </Button>
              }
            />
          )}
        </PermissionGate>
      )}

      <PdfExportActions
        fetchPdf={() =>
          exportOutboundOrderPdfFn({ data: { outboundOrderId: order.id } })
        }
        permission="outbound:read"
        documentName="phiếu giao hàng"
      />

      {blockedReason && (
        <PermissionGate permission={blockedNotice.permission}>
          <p className="w-full text-xs text-warning-ink">
            {`${blockedNotice.title}: ${blockedReason}.`}
          </p>
        </PermissionGate>
      )}
    </div>
  );
}
