import { flexRender, useTable } from '@tanstack/react-table';
import { PackageSearch } from 'lucide-react';
import { useMemo } from 'react';
import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { AddPaymentRequestItemsDialog } from '@/features/payment-requests/components/composites/AddPaymentRequestItemsDialog';
import { PaymentRequestExtraCostField } from '@/features/payment-requests/components/composites/PaymentRequestExtraCostField';
import { PaymentRequestFormSection } from '@/features/payment-requests/components/composites/PaymentRequestFormSection';
import { PaymentRequestInvoiceField } from '@/features/payment-requests/components/composites/PaymentRequestInvoiceField';
import { buildPaymentRequestItemColumns } from '@/features/payment-requests/components/composites/PaymentRequestItemsTableColumns';
import { PaymentRequestNoteField } from '@/features/payment-requests/components/composites/PaymentRequestNoteField';
import { useHasPermission } from '@/hooks/use-permissions';
import { amountToWords } from '@/lib/amount-to-words';
import {
  currencyUnitLabels,
  decimalFormatter,
  formatSignedAmount,
  moneyDecimals,
} from '@/lib/currency';
import { appTableFeatures } from '@/lib/table-features';
import { Currency } from '@/lib/types/order.type';
import type { PaymentRequestDetail } from '@/lib/types/payment-request.type';
import { PaymentRequestStatus } from '@/lib/types/payment-request.type';
import { roundDecimal } from '@/lib/utils';

type FooterRowProps = {
  label: string;
  value: number;
  unitLabel: string;
};

function FooterRow({ label, value, unitLabel }: FooterRowProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt>{label}</dt>
      <dd className="font-medium whitespace-nowrap text-foreground tabular-nums">
        {decimalFormatter.format(value)} {unitLabel}
      </dd>
    </div>
  );
}

type ExtraCostRowProps = {
  extraCost: number;
  extraCostNote?: string | null;
  unitLabel: string;
};

function ExtraCostRow({
  extraCost,
  extraCostNote,
  unitLabel,
}: ExtraCostRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 text-primary">
      <dt className="flex items-center gap-1.5 font-medium">
        <span>Chi phí phát sinh</span>
        {extraCostNote && (
          <span className="text-[11px] font-normal text-muted-foreground">
            ({extraCostNote})
          </span>
        )}
      </dt>
      <dd className="font-semibold whitespace-nowrap text-primary tabular-nums">
        {formatSignedAmount(extraCost)} {unitLabel}
      </dd>
    </div>
  );
}

type PaymentRequestItemsSectionProps = {
  paymentRequest: PaymentRequestDetail;
  currentExtraCost: number;
  currentExtraCostNote: string;
  hasUnsavedChanges?: boolean;
  isSaving?: boolean;
  onExtraCostChange?: (next: {
    extraCost: number;
    extraCostNote: string | null;
  }) => void;
  onSave?: () => void;
  onRevert?: () => void;
};

// Section header + table — no pagination; PO line counts are small. Same "tiêu đề dải" idiom as
// PurchaseOrderItemsSection.tsx.
export function PaymentRequestItemsSection({
  paymentRequest,
  currentExtraCost,
  currentExtraCostNote,
  hasUnsavedChanges,
  isSaving,
  onExtraCostChange,
  onSave,
  onRevert,
}: PaymentRequestItemsSectionProps) {
  const canUpdate = useHasPermission('purchasing:update');
  const isDraftOrRejected =
    paymentRequest.status === PaymentRequestStatus.DRAFT ||
    paymentRequest.status === PaymentRequestStatus.REJECTED;
  const canEditLines = canUpdate && isDraftOrRejected;
  const columns = useMemo(
    () =>
      buildPaymentRequestItemColumns({
        paymentRequestId: paymentRequest.id,
        currency: paymentRequest.currency,
        editable: canEditLines,
      }),
    [paymentRequest.id, paymentRequest.currency, canEditLines],
  );
  const unitLabel = currencyUnitLabels[paymentRequest.currency];
  // Other cost and advance are totals in the footer, not goods lines.
  const goodsLines = useMemo(
    () =>
      paymentRequest.items.filter(
        (item) => item.inventoryReceiptItemId !== null,
      ),
    [paymentRequest.items],
  );

  const table = useTable({
    data: goodsLines,
    columns,
    features: appTableFeatures,
    getRowId: (item) => item.id,
  });

  return (
    <div className="border-b border-border not-first:border-t">
      <h3 className="flex items-center gap-2 border-b border-border bg-muted/30 px-4 py-3 text-xs font-medium tracking-wide text-foreground uppercase sm:px-5">
        <PackageSearch className="size-3.5 text-muted-foreground" />
        Danh sách vật tư / hàng hóa
        {canEditLines && (
          <span className="ml-auto tracking-normal normal-case">
            <AddPaymentRequestItemsDialog paymentRequest={paymentRequest} />
          </span>
        )}
      </h3>

      {goodsLines.length === 0 ? (
        <TableEmpty
          icon={PackageSearch}
          title="Chưa có vật tư nào"
          description="Yêu cầu thanh toán này chưa có dòng vật tư nào."
        />
      ) : (
        <Table aria-label="Danh sách vật tư / hàng hóa">
          <TableHeader className="[&>tr]:h-12 [&>tr]:hover:bg-muted/45">
            <TableRow>
              {table.getFlatHeaders().map((header) => (
                <TableHead
                  key={header.id}
                  className={header.column.columnDef.meta?.headerClassName}
                >
                  {!header.isPlaceholder &&
                    flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} className="h-14 bg-card hover:bg-muted/25">
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cell.column.columnDef.meta?.cellClassName}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {paymentRequest.items.length > 0 && (
        <>
          {/* Totals sit right under the table: notes on the left, on the right how the requested
              amount is reached (goods + VAT + other cost − advance + extra cost). */}
          <div className="grid grid-cols-1 gap-4 border-t border-border px-4 py-4 sm:px-5 lg:grid-cols-2 lg:gap-10">
            <div className="space-y-2 text-xs">
              <p>
                <span className="text-muted-foreground">
                  Số tiền viết bằng chữ:{' '}
                </span>
                <span className="font-medium text-foreground italic">
                  {amountToWords(
                    paymentRequest.requestedAmount,
                    paymentRequest.currency,
                  )}
                </span>
              </p>
              {paymentRequest.otherCostNote && (
                <p className="text-muted-foreground">
                  <span className="font-medium text-foreground">
                    Chi phí khác:
                  </span>{' '}
                  {paymentRequest.otherCostNote}
                </p>
              )}
              {paymentRequest.advancePaymentNote && (
                <p className="text-muted-foreground">
                  <span className="font-medium text-foreground">
                    Tạm ứng NCC:
                  </span>{' '}
                  {paymentRequest.advancePaymentNote}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-3">
              <dl className="space-y-2 text-xs text-muted-foreground">
                <FooterRow
                  label="Thành tiền (chưa thuế)"
                  value={paymentRequest.subtotal}
                  unitLabel={unitLabel}
                />
                {paymentRequest.vatByRate.map(({ vatPercent, vatAmount }) => (
                  <FooterRow
                    key={vatPercent}
                    label={`Thuế VAT ${decimalFormatter.format(vatPercent)}%`}
                    value={vatAmount}
                    unitLabel={unitLabel}
                  />
                ))}
                <FooterRow
                  label="Chi phí khác"
                  value={paymentRequest.otherCost}
                  unitLabel={unitLabel}
                />
                <FooterRow
                  label="Tổng giá trị"
                  value={paymentRequest.purchaseOrderTotalAmount}
                  unitLabel={unitLabel}
                />
                {paymentRequest.advancePaymentAmount > 0 && (
                  <FooterRow
                    label="Đã tạm ứng NCC"
                    value={-paymentRequest.advancePaymentAmount}
                    unitLabel={unitLabel}
                  />
                )}
                {paymentRequest.extraCost !== 0 && (
                  <ExtraCostRow
                    extraCost={paymentRequest.extraCost}
                    extraCostNote={paymentRequest.extraCostNote}
                    unitLabel={unitLabel}
                  />
                )}
              </dl>

              <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1 border-t border-border/60 pt-3">
                <span className="pt-1 font-heading text-sm font-medium text-foreground">
                  Còn lại phải thanh toán
                </span>
                <div className="ml-auto text-right">
                  <span className="font-mono text-2xl font-semibold tracking-tight text-primary tabular-nums">
                    {decimalFormatter.format(paymentRequest.requestedAmount)}
                  </span>
                  <span className="ml-1 text-xs font-medium text-primary">
                    {unitLabel}
                  </span>
                  {paymentRequest.currency !== Currency.VND && (
                    <p className="text-xs text-muted-foreground tabular-nums">
                      ≈{' '}
                      {decimalFormatter.format(
                        roundDecimal(
                          paymentRequest.requestedAmount *
                            paymentRequest.exchangeRate,
                          moneyDecimals(Currency.VND),
                        ),
                      )}{' '}
                      {currencyUnitLabels[Currency.VND]}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* The inputs sit below the totals and use the full width. */}
          <div className="space-y-4 border-t border-border px-4 py-4 sm:px-5">
            <PaymentRequestFormSection
              title="Hóa đơn & ghi chú"
              description="Số hóa đơn NCC để đối chiếu; ghi chú hiển thị trên bản in (mặc định lấy từ đơn đặt hàng NCC)."
            >
              <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                <PaymentRequestInvoiceField
                  paymentRequestId={paymentRequest.id}
                  supplierInvoiceNo={paymentRequest.supplierInvoiceNo}
                  editable={
                    paymentRequest.status !== PaymentRequestStatus.CANCELLED
                  }
                />
                <PaymentRequestNoteField
                  paymentRequestId={paymentRequest.id}
                  note={paymentRequest.note}
                  purchaseOrderNote={paymentRequest.purchaseOrderNote}
                  editable={
                    paymentRequest.status !== PaymentRequestStatus.CANCELLED
                  }
                />
              </div>
            </PaymentRequestFormSection>

            {/* Extra cost after ordering */}
            <PaymentRequestExtraCostField
              extraCost={paymentRequest.extraCost}
              extraCostNote={paymentRequest.extraCostNote}
              currentExtraCost={currentExtraCost}
              currentExtraCostNote={currentExtraCostNote}
              currency={paymentRequest.currency}
              editable={isDraftOrRejected}
              hasUnsavedChanges={hasUnsavedChanges}
              isSaving={isSaving}
              errorMessage={
                paymentRequest.requestedAmount < 0
                  ? 'Số đề nghị thanh toán không được âm. Giảm số tiền giảm trừ.'
                  : null
              }
              onExtraCostChange={onExtraCostChange ?? (() => {})}
              onSave={onSave}
              onRevert={onRevert}
            />
          </div>
        </>
      )}
    </div>
  );
}
