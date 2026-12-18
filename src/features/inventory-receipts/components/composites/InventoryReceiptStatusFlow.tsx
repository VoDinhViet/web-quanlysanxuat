import { AltArrowRight, InfoCircle } from '@solar-icons/react';

import { InventoryReceiptStatusBadge } from '@/features/inventory-receipts/components/primitives/InventoryReceiptBadges';
import { InventoryReceiptStatus } from '@/lib/types/inventory-receipt.type';

type FlowStep = {
  status: InventoryReceiptStatus;
  // Who moves the receipt into this status, shown on the arrow before it.
  by?: string;
  caption?: string;
};

const postedStep: FlowStep = {
  status: InventoryReceiptStatus.POSTED,
  by: 'Kho bấm "Xác nhận nhập kho"',
  caption: 'Tồn kho tăng, không huỷ được',
};

const iqcSteps: FlowStep[] = [
  { status: InventoryReceiptStatus.PENDING_IQC },
  { status: InventoryReceiptStatus.IQC_COMPLETED, by: 'QC kiểm xong' },
  postedStep,
];

const directSteps: FlowStep[] = [
  { status: InventoryReceiptStatus.PENDING_RECEIPT },
  postedStep,
];

type InventoryReceiptStatusFlowProps = {
  requiresIqc: boolean;
  note?: string;
};

// Shows where the receipt goes after "Xác nhận" on the confirm step of every create wizard; it
// follows the QC choice live.
export function InventoryReceiptStatusFlow({
  requiresIqc,
  note,
}: InventoryReceiptStatusFlowProps) {
  const steps = requiresIqc ? iqcSteps : directSteps;

  return (
    <div className="mt-4 space-y-3 rounded-md bg-muted/30 p-4 text-xs">
      <p className="font-medium text-foreground">Sau khi bấm "Xác nhận"</p>

      <ol className="flex flex-wrap items-start gap-x-2 gap-y-3">
        {steps.map((step) => (
          <li key={step.status} className="flex items-start gap-2">
            {step.by && (
              <span className="flex items-center gap-1 pt-0.5 text-muted-foreground">
                {step.by}
                <AltArrowRight className="size-4 shrink-0" />
              </span>
            )}
            <span className="flex flex-col gap-1">
              <InventoryReceiptStatusBadge
                status={step.status}
                className="text-xs"
              />
              {step.caption && (
                <span className="text-muted-foreground">{step.caption}</span>
              )}
            </span>
          </li>
        ))}
      </ol>

      <p className="flex flex-wrap items-center gap-1.5 text-muted-foreground">
        "Lưu nháp" giữ phiếu ở
        <InventoryReceiptStatusBadge
          status={InventoryReceiptStatus.DRAFT}
          className="text-xs"
        />
        chưa đụng tồn kho.
      </p>

      {note && (
        <p className="flex items-start gap-1.5 text-muted-foreground">
          <InfoCircle className="mt-px size-4 shrink-0 text-info-ink" />
          {note}
        </p>
      )}
    </div>
  );
}
