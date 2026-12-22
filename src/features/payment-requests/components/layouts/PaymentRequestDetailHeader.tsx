import { AltArrowLeft } from '@solar-icons/react';
import { Link } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { format, parseISO } from 'date-fns';
import type { ReactNode } from 'react';

import { PdfExportActions } from '@/components/shared/composites/PdfExportActions';
import { LinkButton } from '@/components/ui/button';
import { exportPaymentRequestPdf } from '@/features/payment-requests/api/server-functions/export-payment-request-pdf.api';
import { PaymentRequestAmountStrip } from '@/features/payment-requests/components/composites/PaymentRequestAmountStrip';
import { PaymentRequestMoreLinks } from '@/features/payment-requests/components/composites/PaymentRequestMoreLinks';
import { PaymentRequestUrgencyToggle } from '@/features/payment-requests/components/composites/PaymentRequestUrgencyToggle';
import { PaymentRequestDetailActions } from '@/features/payment-requests/components/layouts/PaymentRequestDetailActions';
import { PaymentRequestStatusBadge } from '@/features/payment-requests/components/primitives/PaymentRequestBadges';
import { currencySymbols, decimalFormatter } from '@/lib/currency';
import { vnZone } from '@/lib/time';
import type { PaymentRequestDetail } from '@/lib/types/payment-request.type';
import { PaymentRequestStatus } from '@/lib/types/payment-request.type';

type PaymentRequestDetailHeaderProps = {
  paymentRequest: PaymentRequestDetail;
  hasUnsavedChanges?: boolean;
  isSaving?: boolean;
  onSave?: () => void;
  onRevert?: () => void;
};

// Nhà cung cấp đã dời sang PaymentRequestSupplierCard.tsx (sidebar) — header giờ chỉ còn 4 ô về
// *chứng từ*: PO / Phiếu nhập / Tổng giá trị / Ngày tạo YCTT. Số tiền đề nghị chi + hạn thanh toán lên
// PaymentRequestAmountStrip (điểm nhấn chính của trang).
export function PaymentRequestDetailHeader({
  paymentRequest,
  hasUnsavedChanges,
  isSaving,
  onSave,
  onRevert,
}: PaymentRequestDetailHeaderProps) {
  const exportPaymentRequestPdfFn = useServerFn(exportPaymentRequestPdf);
  // Other cost and advance lines carry no receipt.
  const receiptCodeById = new Map(
    paymentRequest.items.flatMap((item) => {
      if (!item.inventoryReceiptId) return [];
      return [[item.inventoryReceiptId, item.receiptCode] as const];
    }),
  );

  return (
    <div className="flex flex-col gap-4 px-4 py-4 sm:px-5">
      {/* Back + code + badge, cùng hàng với action buttons — cả 2 là 1 hàng flex full width, để
          divider của PaymentRequestAmountStrip bên dưới kéo hết chiều rộng thẻ thay vì chỉ hết
          chiều rộng cột trái (bản cũ lồng amount strip trong cùng flex item với action buttons,
          border-t vì vậy hụt hẳn phần bên phải). */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <LinkButton
            to="/manage/payment-requests"
            search={{ page: 1, limit: 10 }}
            variant="ghost"
            className="-ml-1.5 gap-1.5 text-muted-foreground hover:text-foreground"
            aria-label="Quay lại danh sách yêu cầu thanh toán"
          >
            <AltArrowLeft className="size-4" />
            <span className="hidden sm:inline">Quay lại</span>
          </LinkButton>

          <span className="font-mono text-lg font-semibold text-foreground">
            {paymentRequest.code}
          </span>
          <PaymentRequestStatusBadge status={paymentRequest.status} />
          <PaymentRequestUrgencyToggle
            paymentRequestId={paymentRequest.id}
            isUrgent={paymentRequest.isUrgent}
            editable={
              paymentRequest.status !== PaymentRequestStatus.PAID &&
              paymentRequest.status !== PaymentRequestStatus.CANCELLED
            }
          />
        </div>

        {/* Printing works in every status, so it sits outside the status actions. */}
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
          <PdfExportActions
            fetchPdf={() =>
              exportPaymentRequestPdfFn({
                data: { paymentRequestId: paymentRequest.id },
              })
            }
            permission="purchasing:read"
            documentName="đề nghị thanh toán"
          />
          <PaymentRequestDetailActions
            paymentRequest={paymentRequest}
            hasUnsavedChanges={hasUnsavedChanges}
            isSaving={isSaving}
            onSave={onSave}
            onRevert={onRevert}
          />
        </div>
      </div>

      <PaymentRequestAmountStrip paymentRequest={paymentRequest} />

      {/* Meta fields — 4 ô về chứng từ */}
      <div className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-4">
        <MetaField
          label="PO"
          value={
            <PaymentRequestMoreLinks
              links={paymentRequest.purchaseOrders.map((purchaseOrder) => (
                <Link
                  key={purchaseOrder.id}
                  to="/manage/purchase-orders/$purchaseOrderId"
                  params={{ purchaseOrderId: purchaseOrder.id }}
                  className="font-mono text-primary hover:underline"
                >
                  {purchaseOrder.code}
                </Link>
              ))}
            />
          }
        />
        <MetaField
          label="Phiếu nhập"
          value={
            <PaymentRequestMoreLinks
              links={[...receiptCodeById].map(([receiptId, receiptCode]) => (
                <Link
                  key={receiptId}
                  to="/manage/inventory-receipts/$inventoryReceiptId"
                  params={{ inventoryReceiptId: receiptId }}
                  className="font-mono text-primary hover:underline"
                >
                  {receiptCode}
                </Link>
              ))}
            />
          }
        />
        <MetaField
          label="Tổng giá trị"
          value={`${decimalFormatter.format(paymentRequest.purchaseOrderTotalAmount)} ${currencySymbols[paymentRequest.currency]}`}
        />
        <MetaField
          label="Ngày tạo YCTT"
          value={format(
            parseISO(paymentRequest.createdAt, { in: vnZone }),
            'dd/MM/yyyy',
          )}
        />
      </div>
    </div>
  );
}

type MetaFieldProps = {
  label: string;
  value: ReactNode;
};

function MetaField({ label, value }: MetaFieldProps) {
  return (
    <div className="min-w-0 space-y-1">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <div className="text-sm font-medium text-foreground">{value}</div>
    </div>
  );
}
