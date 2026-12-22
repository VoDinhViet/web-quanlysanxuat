import { AltArrowLeft, CheckCircle } from '@solar-icons/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { createPaymentRequest } from '@/features/payment-requests/api/server-functions/create-payment-request.api';
import { BillableLinesTable } from '@/features/payment-requests/components/composites/BillableLinesTable';
import type { BilledQuantityByReceiptItemId } from '@/features/payment-requests/constants/billable-preview';
import {
  isCreditLine,
  limitToUnbilled,
  previewPaymentRequest,
} from '@/features/payment-requests/constants/billable-preview';
import { currencySymbols, decimalFormatter } from '@/lib/currency';
import type {
  BillableItems,
  BillableLine,
} from '@/lib/types/payment-request.type';

type CreatePaymentRequestItemsSectionProps = {
  supplierId: string;
  receiptIds: string[];
  billableItems: BillableItems;
  onBack: () => void;
};

// Every line of the first currency starts ticked with its whole unbilled quantity.
function tickAllLines(lines: BillableLine[]): BilledQuantityByReceiptItemId {
  const payableLines = lines.filter((line) => !isCreditLine(line));

  return Object.fromEntries(
    payableLines
      .filter((line) => line.currency === payableLines[0]?.currency)
      .map((line) => [line.inventoryReceiptItemId, line.unbilledQuantity]),
  );
}

export function CreatePaymentRequestItemsSection({
  supplierId,
  receiptIds,
  billableItems,
  onBack,
}: CreatePaymentRequestItemsSectionProps) {
  // Credits of the supplier are shown whatever the receipt: the backend always takes them in.
  const lines = billableItems.lines.filter(
    (line) =>
      receiptIds.includes(line.inventoryReceiptId) || isCreditLine(line),
  );
  const [chosenQuantities, setChosenQuantities] = useState(() =>
    tickAllLines(lines),
  );
  const quantityByReceiptItemId = limitToUnbilled(lines, chosenQuantities);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const createPaymentRequestFn = useServerFn(createPaymentRequest);

  const selectedLines = lines.filter(
    (line) =>
      quantityByReceiptItemId[line.inventoryReceiptItemId] !== undefined,
  );
  const currency = selectedLines[0]?.currency;

  const {
    mutate: create,
    isPending,
    error,
  } = useMutation({
    mutationFn: () =>
      createPaymentRequestFn({
        data: {
          supplierId,
          items: selectedLines.map((line) => ({
            inventoryReceiptItemId: line.inventoryReceiptItemId,
            billedQuantity:
              quantityByReceiptItemId[line.inventoryReceiptItemId] ??
              line.unbilledQuantity,
          })),
        },
      }),
    onSuccess: async () => {
      toast.success('Đã tạo yêu cầu thanh toán.');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['payment-requests'] }),
        queryClient.invalidateQueries({ queryKey: ['reports'] }),
        queryClient.invalidateQueries({ queryKey: ['inventory-receipts'] }),
      ]);
      await navigate({
        to: '/manage/payment-requests',
        search: { page: 1, limit: 10 },
      });
    },
    onError: () =>
      queryClient.invalidateQueries({ queryKey: ['payment-requests'] }),
  });

  const preview =
    currency &&
    previewPaymentRequest(billableItems, quantityByReceiptItemId, currency);
  const isNegative = preview !== undefined && preview.requestedAmount < 0;

  return (
    <>
      <div className="px-4 py-5 sm:px-5">
        <h2 className="font-heading text-base font-medium text-foreground">
          ② Chọn vật tư và số lượng thanh toán
        </h2>
        <p className="text-sm text-muted-foreground">
          Bỏ tick dòng chưa trả, sửa SL nếu chỉ trả một phần. Mỗi yêu cầu chỉ
          gồm một loại tiền.
        </p>

        <div className="mt-4">
          <BillableLinesTable
            lines={lines}
            quantityByReceiptItemId={quantityByReceiptItemId}
            onQuantitiesChange={setChosenQuantities}
            currency={currency}
            disabled={isPending}
          />
        </div>

        <div className="mt-4 ml-auto flex w-full max-w-sm flex-col gap-3 border-t border-border pt-4">
          {currency && preview ? (
            <PreviewAmounts
              preview={preview}
              symbol={currencySymbols[currency]}
              selectedCount={selectedLines.length}
            />
          ) : (
            <p className="text-right text-sm text-muted-foreground">
              Chọn ít nhất một dòng hàng.
            </p>
          )}
          {isNegative && (
            <p className="text-sm text-destructive">
              Số đề nghị thanh toán không được âm. Chọn thêm hàng.
            </p>
          )}
          {error && <p className="text-sm text-destructive">{error.message}</p>}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5">
        <Button
          type="button"
          variant="ghost"
          className="text-muted-foreground hover:text-foreground"
          disabled={isPending}
          onClick={onBack}
        >
          <AltArrowLeft className="size-4" />
          Quay lại chọn phiếu nhập
        </Button>
        <Button
          type="button"
          disabled={!preview || isNegative || isPending}
          onClick={() => create()}
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <CheckCircle className="size-4" />
          )}
          Tạo yêu cầu thanh toán
        </Button>
      </div>
    </>
  );
}

type PreviewAmountsProps = {
  preview: ReturnType<typeof previewPaymentRequest>;
  symbol: string;
  selectedCount: number;
};

function PreviewAmounts({
  preview,
  symbol,
  selectedCount,
}: PreviewAmountsProps) {
  // Zero lines are left out: most suppliers have no return, other cost or advance.
  const adjustments = [
    { label: 'Trừ hàng trả NCC', amount: preview.creditAmount },
    { label: 'Chi phí khác', amount: preview.otherCost },
    { label: 'Trừ tạm ứng', amount: -preview.advanceAmount },
  ].filter(({ amount }) => amount !== 0);

  return (
    <>
      <dl className="space-y-2 text-xs text-muted-foreground">
        <AmountRow
          label={`Tiền hàng (${selectedCount} dòng, gồm thuế)`}
          amount={preview.goodsAmount}
          symbol={symbol}
        />
        {adjustments.map(({ label, amount }) => (
          <AmountRow
            key={label}
            label={label}
            amount={amount}
            symbol={symbol}
          />
        ))}
      </dl>
      <div className="flex items-baseline justify-between gap-4 border-t border-border/60 pt-3">
        <span className="text-sm font-medium text-foreground">
          Đề nghị thanh toán
        </span>
        <span className="text-2xl font-semibold tracking-tight whitespace-nowrap text-primary tabular-nums">
          {decimalFormatter.format(preview.requestedAmount)} {symbol}
        </span>
      </div>
    </>
  );
}

type AmountRowProps = {
  label: string;
  amount: number;
  symbol: string;
};

function AmountRow({ label, amount, symbol }: AmountRowProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt>{label}</dt>
      <dd className="font-medium whitespace-nowrap text-foreground tabular-nums">
        {decimalFormatter.format(amount)} {symbol}
      </dd>
    </div>
  );
}
