import { PenNewSquare } from '@solar-icons/react';
import { revalidateLogic } from '@tanstack/react-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import type { z } from 'zod';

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
import { correctReceiptItem } from '@/features/inventory-receipts/api/server-functions/correct-receipt-item.api';
import { QuantityChangeLabel } from '@/features/inventory-receipts/components/composites/ReceiptItemCorrectionHistory';
import { correctReceiptItemSchema } from '@/features/inventory-receipts/schemas/correct-receipt-item.schema';
import { useAppForm } from '@/hooks/use-app-form';
import { decimalFormatter } from '@/lib/currency';
import type { InventoryReceiptItemDetail } from '@/lib/types/inventory-receipt.type';
import { cn, roundDecimal } from '@/lib/utils';

const correctReceiptItemFormSchema = correctReceiptItemSchema.omit({
  receiptId: true,
  itemId: true,
});

type CorrectReceiptItemDialogProps = {
  receiptId: string;
  item: InventoryReceiptItemDetail;
};

// Fixes a quantity typed wrong on a posted purchase receipt, with a mandatory reason.
export function CorrectReceiptItemDialog({
  receiptId,
  item,
}: CorrectReceiptItemDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-auto px-1.5 py-0.5 text-[11px] text-muted-foreground"
          >
            <PenNewSquare className="size-3" />
            Điều chỉnh SL nhập
          </Button>
        }
      />
      <DialogContent className="sm:max-w-md">
        <CorrectReceiptItemForm
          receiptId={receiptId}
          item={item}
          onClose={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

type CorrectReceiptItemFormProps = CorrectReceiptItemDialogProps & {
  onClose: () => void;
};

function CorrectReceiptItemForm({
  receiptId,
  item,
  onClose,
}: CorrectReceiptItemFormProps) {
  const queryClient = useQueryClient();
  const correctReceiptItemFn = useServerFn(correctReceiptItem);

  const {
    mutateAsync: correct,
    isPending,
    error,
  } = useMutation({
    mutationFn: (value: z.output<typeof correctReceiptItemFormSchema>) =>
      correctReceiptItemFn({
        data: { receiptId, itemId: item.id, ...value },
      }),
    // A correction moves stock, the PO progress and the payment requests holding the line.
    onSuccess: async () => {
      onClose();
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['inventory-receipts'] }),
        queryClient.invalidateQueries({ queryKey: ['payment-requests'] }),
        queryClient.invalidateQueries({ queryKey: ['purchase-orders'] }),
        queryClient.invalidateQueries({ queryKey: ['purchase-ledger'] }),
        queryClient.invalidateQueries({ queryKey: ['inventory-products'] }),
        queryClient.invalidateQueries({ queryKey: ['reports'] }),
      ]);
    },
  });

  function isOutOfRange(quantity: number | undefined) {
    const range = item.correctionRange;
    if (!range || quantity === undefined) return false;
    return quantity < range.min || quantity > range.max;
  }

  const defaultValues: z.input<typeof correctReceiptItemFormSchema> = {
    quantity: item.quantity,
    quotationQuantity: item.quotationQuantity ?? undefined,
    reason: '',
  };
  const form = useAppForm({
    defaultValues,
    validationLogic: revalidateLogic(),
    validators: { onDynamic: correctReceiptItemFormSchema },
    onSubmit: ({ value }) =>
      correct(correctReceiptItemFormSchema.parse(value)).catch(() => undefined),
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (form.state.isSubmitting) return;
        form.handleSubmit();
      }}
      noValidate
      className="flex flex-col gap-5"
    >
      <DialogHeader className="gap-1">
        <DialogTitle className="text-base font-medium">
          Điều chỉnh SL nhập
        </DialogTitle>
        <DialogDescription className="text-xs leading-normal">
          {item.item.name}. Nhập số thực nhận đúng; tồn kho, tiến độ đơn đặt
          hàng và tiền thanh toán đổi theo.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-1.5">
        <form.AppField name="quantity">
          {(field) => (
            <field.NumberField
              label={`Số lượng đúng (${item.unit.name})`}
              required
            />
          )}
        </form.AppField>

        {/* Tells the user the accepted range and which way the stock will move. */}
        <form.Subscribe selector={(state) => state.values.quantity}>
          {(quantity) => {
            const delta = roundDecimal(
              (quantity ?? item.quantity) - item.quantity,
            );
            return (
              <>
                <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                  Đang ghi {decimalFormatter.format(item.quantity)}{' '}
                  {item.unit.name}
                  {delta !== 0 && (
                    <>
                      <span>·</span>
                      <QuantityChangeLabel
                        delta={delta}
                        unitName={item.unit.name}
                      />
                    </>
                  )}
                </p>
                {item.correctionRange && (
                  <p
                    className={cn(
                      'text-xs text-muted-foreground',
                      isOutOfRange(quantity) && 'font-medium text-destructive',
                    )}
                  >
                    Nhập được từ{' '}
                    {decimalFormatter.format(item.correctionRange.min)} đến{' '}
                    {decimalFormatter.format(item.correctionRange.max)}{' '}
                    {item.unit.name}
                  </p>
                )}
              </>
            );
          }}
        </form.Subscribe>
      </div>

      {item.quotationUnit && (
        <form.AppField name="quotationQuantity">
          {(field) => (
            <field.NumberField
              label={`Số lượng đúng (${item.quotationUnit})`}
              required
            />
          )}
        </form.AppField>
      )}

      <form.AppField name="reason">
        {(field) => (
          <field.TextareaField
            label="Lý do"
            required
            maxLength={500}
            placeholder="Ví dụ: gõ nhầm số lượng lúc nhập"
          />
        )}
      </form.AppField>

      {error && <p className="text-sm text-destructive">{error.message}</p>}

      <DialogFooter className="gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isPending}
        >
          Đóng
        </Button>
        <form.Subscribe selector={(state) => state.values.quantity}>
          {(quantity) => (
            <Button
              type="submit"
              disabled={isPending || isOutOfRange(quantity)}
            >
              {isPending ? 'Đang xử lý...' : 'Điều chỉnh'}
            </Button>
          )}
        </form.Subscribe>
      </DialogFooter>
    </form>
  );
}
