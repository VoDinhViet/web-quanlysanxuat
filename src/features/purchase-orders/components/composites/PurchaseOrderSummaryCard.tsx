import { Calculator } from 'lucide-react';
import { currencyUnitLabels, decimalFormatter } from '@/lib/currency';
import type { PurchaseOrderDetail } from '@/lib/types/purchase-order.type';

type PurchaseOrderSummaryCardProps = {
  purchaseOrder: PurchaseOrderDetail;
};

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground tabular-nums">{value}</span>
    </div>
  );
}

// Tiền hàng/VAT/tổng tiền do BE tính (cùng công thức với số yêu cầu thanh toán chốt); dòng chưa có
// unitPrice tính 0 nên vẫn báo số dòng thiếu để không đánh lừa người dùng là tổng đã đầy đủ.
export function PurchaseOrderSummaryCard({
  purchaseOrder,
}: PurchaseOrderSummaryCardProps) {
  const totalQuantity = purchaseOrder.items.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );
  const totalReceived = purchaseOrder.items.reduce(
    (sum, item) => sum + item.receivedQuantity,
    0,
  );
  const totalRemaining = Math.max(totalQuantity - totalReceived, 0);
  const missingUnitPriceCount = purchaseOrder.items.filter(
    (item) => item.unitPrice === null,
  ).length;
  const unitLabel = currencyUnitLabels[purchaseOrder.currency];

  return (
    <section className="overflow-hidden rounded-lg bg-card shadow-card">
      <div className="flex items-center gap-2 border-b border-border/60 px-4 py-3.5 font-heading text-base font-medium tracking-tight text-foreground sm:px-5">
        <Calculator className="size-4 text-muted-foreground" />
        Tóm tắt giá trị đơn
      </div>

      <div className="flex flex-col gap-3 px-4 py-3.5 sm:px-5">
        <div className="space-y-1">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Tổng SL đặt
          </p>
          <p className="text-sm font-medium text-foreground tabular-nums">
            {decimalFormatter.format(totalQuantity)}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 border-t border-border/50 pt-2">
          <div className="space-y-0.5">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Đã nhận
            </p>
            <p className="text-sm font-medium text-success tabular-nums">
              {decimalFormatter.format(totalReceived)}
            </p>
          </div>
          <div className="space-y-0.5">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Còn lại
            </p>
            <p className="text-sm font-medium text-foreground tabular-nums">
              {decimalFormatter.format(totalRemaining)}
            </p>
          </div>
        </div>

        <div className="space-y-1.5 border-t border-border/50 pt-2">
          <SummaryRow
            label="Thành tiền (chưa thuế)"
            value={`${decimalFormatter.format(purchaseOrder.subtotal)} ${unitLabel}`}
          />
          {purchaseOrder.vatByRate.map(({ vatPercent, vatAmount }) => (
            <SummaryRow
              key={vatPercent}
              label={`Thuế VAT ${decimalFormatter.format(vatPercent)}%`}
              value={`${decimalFormatter.format(vatAmount)} ${unitLabel}`}
            />
          ))}
          <SummaryRow
            label="Chi phí khác"
            value={`${decimalFormatter.format(purchaseOrder.otherCost)} ${unitLabel}`}
          />
          {missingUnitPriceCount > 0 && (
            <p className="text-xs text-warning">
              Có {missingUnitPriceCount} dòng chưa nhập đơn giá
            </p>
          )}
        </div>

        <div className="space-y-1 border-t border-border/50 pt-2">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Tổng tiền
          </p>
          <p className="text-base font-medium text-foreground tabular-nums">
            {decimalFormatter.format(purchaseOrder.totalAmount)} {unitLabel}
          </p>
        </div>
      </div>
    </section>
  );
}
