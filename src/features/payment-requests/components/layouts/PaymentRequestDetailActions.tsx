import { CheckCircle, CloseCircle, Diskette } from '@solar-icons/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Loader2, RotateCcw, Send, Undo2 } from 'lucide-react';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { markPaymentRequestPaid } from '@/features/payment-requests/api/server-functions/mark-payment-request-paid.api';
import { recreatePaymentRequest } from '@/features/payment-requests/api/server-functions/recreate-payment-request.api';
import { PaymentRequestCancelDialog } from '@/features/payment-requests/components/composites/PaymentRequestCancelDialog';
import { PaymentRequestRejectDialog } from '@/features/payment-requests/components/composites/PaymentRequestRejectDialog';
import { SendPaymentRequestDialog } from '@/features/payment-requests/components/composites/SendPaymentRequestDialog';
import type { PaymentRequestDetail } from '@/lib/types/payment-request.type';
import { PaymentRequestStatus } from '@/lib/types/payment-request.type';

type PaymentRequestDetailActionsProps = {
  paymentRequest: PaymentRequestDetail;
  hasUnsavedChanges?: boolean;
  isSaving?: boolean;
  onSave?: () => void;
  onRevert?: () => void;
};

const UNSAVED_EXTRA_COST_HINT =
  'Vui lòng lưu chi phí phát sinh trước khi đề nghị thanh toán';

// PH-134 flow: DRAFT / REJECTED → người mua lưu phát sinh rồi "Đề nghị thanh toán" (hoặc "Đề nghị
// lại"); PENDING → kế toán "Từ chối" (dialog lý do) hoặc "Xác nhận thanh toán"; CANCELLED →
// "Tạo lại phiếu" (cần quyền riêng); PAID không còn thao tác. "Hủy yêu cầu" luôn là dialog riêng có lý do bắt buộc — see
// PaymentRequestCancelDialog.tsx.
export function PaymentRequestDetailActions({
  paymentRequest,
  hasUnsavedChanges = false,
  isSaving = false,
  onSave,
  onRevert,
}: PaymentRequestDetailActionsProps) {
  const queryClient = useQueryClient();
  const markPaymentRequestPaidFn = useServerFn(markPaymentRequestPaid);
  const recreatePaymentRequestFn = useServerFn(recreatePaymentRequest);

  const markPaidMutation = useMutation({
    mutationFn: () =>
      markPaymentRequestPaidFn({
        data: { paymentRequestId: paymentRequest.id },
      }),
    // No body on success (204) — invalidate list + paymentRequest so both refetch the new status;
    // `reports` refreshes the sidebar's "yêu cầu chờ thanh toán" count.
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['payment-requests'] }),
        queryClient.invalidateQueries({ queryKey: ['reports'] }),
      ]),
    // Stale-status guard: a failed transition means the status changed under us, so refetch.
    onError: () =>
      queryClient.invalidateQueries({ queryKey: ['payment-requests'] }),
  });

  const recreateMutation = useMutation({
    mutationFn: () =>
      recreatePaymentRequestFn({
        data: { paymentRequestId: paymentRequest.id },
      }),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['payment-requests'] }),
        queryClient.invalidateQueries({ queryKey: ['reports'] }),
      ]),
  });

  const isEditableByBuyer =
    paymentRequest.status === PaymentRequestStatus.DRAFT ||
    paymentRequest.status === PaymentRequestStatus.REJECTED;
  const isAwaitingPayment =
    paymentRequest.status === PaymentRequestStatus.PENDING;
  const isCancelled = paymentRequest.status === PaymentRequestStatus.CANCELLED;
  const isAmountNegative = paymentRequest.requestedAmount < 0;

  if (isCancelled) {
    return (
      <PermissionGate permission="purchasing:approve">
        <Dialog onOpenChange={(next) => next && recreateMutation.reset()}>
          <DialogTrigger
            render={
              <Button type="button" variant="outline">
                <RotateCcw className="size-4" />
                Tạo lại phiếu
              </Button>
            }
          />
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Tạo lại yêu cầu thanh toán</DialogTitle>
              <DialogDescription>
                Đưa yêu cầu{' '}
                <span className="font-mono font-medium">
                  {paymentRequest.code}
                </span>{' '}
                về nháp, giữ nguyên số phiếu. Số tiền được tính lại theo đơn đặt
                hàng NCC, chi phí phát sinh nhập lại từ đầu.
              </DialogDescription>
            </DialogHeader>
            {recreateMutation.error ? (
              <p className="text-sm text-destructive">
                {recreateMutation.error.message}
              </p>
            ) : null}
            <DialogFooter>
              <Button
                type="button"
                disabled={recreateMutation.isPending}
                onClick={() => recreateMutation.mutate()}
              >
                {recreateMutation.isPending ? 'Đang xử lý…' : 'Tạo lại phiếu'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </PermissionGate>
    );
  }

  if (!isEditableByBuyer && !isAwaitingPayment) return null;

  return (
    <div className="flex max-w-full flex-col items-end gap-2">
      <div className="flex flex-wrap items-center justify-end gap-2">
        {isEditableByBuyer && hasUnsavedChanges && onRevert && (
          <Button
            type="button"
            variant="ghost"
            disabled={isSaving}
            onClick={onRevert}
            className="text-muted-foreground hover:text-foreground"
          >
            Hoàn tác
          </Button>
        )}

        {isEditableByBuyer && (
          <PermissionGate permission="purchasing:update">
            <Button
              type="button"
              variant={hasUnsavedChanges ? 'default' : 'outline'}
              disabled={isSaving || !hasUnsavedChanges || isAmountNegative}
              onClick={onSave}
            >
              {isSaving ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Diskette className="size-4" />
              )}
              Lưu phát sinh
            </Button>
          </PermissionGate>
        )}

        {isEditableByBuyer && (
          <PermissionGate permission="purchasing:update">
            {hasUnsavedChanges ? (
              <Tooltip>
                <TooltipTrigger
                  render={
                    <span
                      // biome-ignore lint/a11y/noNoninteractiveTabindex: the disabled button takes no focus, so the wrapper carries the tooltip for keyboard users
                      tabIndex={0}
                    >
                      <Button type="button" disabled>
                        <Send className="size-4" />
                        {sendButtonLabel(paymentRequest)}
                      </Button>
                    </span>
                  }
                />
                <TooltipContent>{UNSAVED_EXTRA_COST_HINT}</TooltipContent>
              </Tooltip>
            ) : (
              <SendPaymentRequestDialog
                paymentRequest={paymentRequest}
                trigger={
                  <Button type="button">
                    <Send className="size-4" />
                    {sendButtonLabel(paymentRequest)}
                  </Button>
                }
              />
            )}
          </PermissionGate>
        )}

        {isAwaitingPayment && (
          <PermissionGate permission="purchasing:approve">
            <PaymentRequestRejectDialog
              paymentRequest={paymentRequest}
              trigger={
                <Button type="button" variant="outline">
                  <Undo2 className="size-4" />
                  Từ chối thanh toán
                </Button>
              }
            />
          </PermissionGate>
        )}

        {isAwaitingPayment && (
          <PermissionGate permission="purchasing:approve">
            <Dialog onOpenChange={(next) => next && markPaidMutation.reset()}>
              <DialogTrigger
                render={
                  <Button type="button" disabled={markPaidMutation.isPending}>
                    <CheckCircle className="size-4" />
                    Xác nhận thanh toán
                  </Button>
                }
              />
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Xác nhận thanh toán</DialogTitle>
                  <DialogDescription>
                    Xác nhận yêu cầu thanh toán{' '}
                    <span className="font-mono font-medium">
                      {paymentRequest.code}
                    </span>{' '}
                    đã được chi? Hành động này không thể hoàn tác.
                  </DialogDescription>
                </DialogHeader>
                {markPaidMutation.error ? (
                  <p className="text-sm text-destructive">
                    {markPaidMutation.error.message}
                  </p>
                ) : null}
                <DialogFooter>
                  <Button
                    type="button"
                    disabled={markPaidMutation.isPending}
                    onClick={() => markPaidMutation.mutate()}
                  >
                    {markPaidMutation.isPending
                      ? 'Đang xử lý…'
                      : 'Xác nhận đã thanh toán'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </PermissionGate>
        )}

        <PermissionGate permission="purchasing:approve">
          <PaymentRequestCancelDialog
            paymentRequest={paymentRequest}
            trigger={
              <Button
                type="button"
                variant="outline"
                className="border-destructive/40 text-destructive"
              >
                <CloseCircle className="size-4" />
                Hủy yêu cầu
              </Button>
            }
          />
        </PermissionGate>
      </div>
    </div>
  );
}

function sendButtonLabel(paymentRequest: PaymentRequestDetail): string {
  return paymentRequest.status === PaymentRequestStatus.REJECTED
    ? 'Đề nghị lại'
    : 'Đề nghị thanh toán';
}
