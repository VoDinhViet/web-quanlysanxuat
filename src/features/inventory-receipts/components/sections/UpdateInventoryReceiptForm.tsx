import { revalidateLogic } from '@tanstack/react-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { format, parseISO } from 'date-fns';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';

import { Button, LinkButton } from '@/components/ui/button';
import { updateInventoryReceipt } from '@/features/inventory-receipts/api/server-functions/update-inventory-receipt.api';
import { UpdateInventoryReceiptHeaderSection } from '@/features/inventory-receipts/components/sections/UpdateInventoryReceiptHeaderSection';
import { UpdateInventoryReceiptItemsSection } from '@/features/inventory-receipts/components/sections/UpdateInventoryReceiptItemsSection';
import type { UpdateInventoryReceiptSchema } from '@/features/inventory-receipts/schemas/update-inventory-receipt.schema';
import { updateInventoryReceiptSchema } from '@/features/inventory-receipts/schemas/update-inventory-receipt.schema';
import { useAppForm } from '@/hooks/use-app-form';
import { vnZone } from '@/lib/time';
import type { InventoryReceiptDetail } from '@/lib/types/inventory-receipt.type';

function getInventoryReceiptDefaultValues(
  inventoryReceipt: InventoryReceiptDetail,
): UpdateInventoryReceiptSchema {
  return {
    receiptId: inventoryReceipt.id,
    receiptType: inventoryReceipt.receiptType,
    receiptDate: format(
      parseISO(inventoryReceipt.receiptDate, { in: vnZone }),
      'yyyy-MM-dd',
    ),
    supplierId: inventoryReceipt.supplier?.id ?? '',
    customerId: inventoryReceipt.customer?.id ?? '',
    purchaseRequestId: inventoryReceipt.purchaseRequest?.id ?? '',
    productionOrderId: inventoryReceipt.productionOrder?.id ?? '',
    productionJobId: inventoryReceipt.productionJob?.id ?? '',
    note: inventoryReceipt.note ?? '',
    reason: inventoryReceipt.reason ?? '',
    items: inventoryReceipt.items.map((item) => ({
      itemId: item.item.id,
      itemLabel: `${item.item.code} — ${item.item.name}`,
      itemUnit: '',
      purchaseOrderItemId: item.purchaseOrderItem?.id ?? '',
      quantity: item.quantity,
      unitPrice: item.unitPrice ?? undefined,
      note: item.note ?? '',
    })),
  };
}

type UpdateInventoryReceiptFormProps = {
  inventoryReceipt: InventoryReceiptDetail;
};

// updateInventoryReceipt trả void — không có gì mới để hiển thị ngoài chính state đã sửa, nên
// onSuccess ở lại trang này (invalidate + toast) thay vì điều hướng, cùng cách UpdateOrderForm.tsx
// làm ("sửa phiếu thường qua nhiều lượt", nút "Quay lại" phía trên form mới là lối ra).
export function UpdateInventoryReceiptForm({
  inventoryReceipt,
}: UpdateInventoryReceiptFormProps) {
  const navigate = useNavigate({
    from: '/manage/inventory-receipts/$inventoryReceiptId/update',
  });
  const queryClient = useQueryClient();
  const updateInventoryReceiptFn = useServerFn(updateInventoryReceipt);

  const { mutateAsync: update, isPending } = useMutation({
    mutationFn: (value: UpdateInventoryReceiptSchema) =>
      updateInventoryReceiptFn({ data: value }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['inventory-receipts'] }),
        queryClient.invalidateQueries({ queryKey: ['purchase-orders'] }),
      ]);
      toast.success('Đã cập nhật phiếu nhập kho');
    },
    onError: (error) => toast.error(error.message),
  });

  const form = useAppForm({
    defaultValues: getInventoryReceiptDefaultValues(inventoryReceipt),
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: updateInventoryReceiptSchema,
    },
    onSubmit: ({ value }) => update(value).catch(() => undefined),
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
      className="space-y-6"
    >
      <div className="overflow-hidden rounded-lg bg-card shadow-card">
        <div className="border-b border-border px-4 py-3 sm:px-5">
          <LinkButton
            to="/manage/inventory-receipts/$inventoryReceiptId"
            params={{ inventoryReceiptId: inventoryReceipt.id }}
            variant="ghost"
            className="-ml-1.5 gap-1.5 text-muted-foreground hover:text-foreground"
            aria-label="Quay lại chi tiết phiếu nhập kho"
          >
            <ArrowLeft className="size-4" />
            Quay lại
          </LinkButton>
        </div>

        <UpdateInventoryReceiptHeaderSection
          form={form}
          disabled={isPending}
          receiptCode={inventoryReceipt.code}
          purchaseOrders={inventoryReceipt.purchaseOrders}
          initialSupplier={
            inventoryReceipt.supplier
              ? {
                  value: inventoryReceipt.supplier.id,
                  label: inventoryReceipt.supplier.name,
                }
              : undefined
          }
          initialCustomer={
            inventoryReceipt.customer
              ? {
                  value: inventoryReceipt.customer.id,
                  label: inventoryReceipt.customer.name,
                }
              : undefined
          }
          initialProductionJob={
            inventoryReceipt.productionJob
              ? {
                  value: inventoryReceipt.productionJob.id,
                  label: inventoryReceipt.productionJob.code,
                }
              : undefined
          }
        />

        <div className="border-t border-border">
          <UpdateInventoryReceiptItemsSection
            form={form}
            disabled={isPending}
            purchaseOrders={inventoryReceipt.purchaseOrders}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 rounded-lg bg-card px-4 py-4 shadow-card sm:px-5">
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={() =>
            void navigate({
              to: '/manage/inventory-receipts/$inventoryReceiptId',
              params: { inventoryReceiptId: inventoryReceipt.id },
            })
          }
        >
          Thoát
        </Button>
        <form.Subscribe
          selector={(state) => [state.canSubmit, state.isSubmitting]}
        >
          {([canSubmit, isSubmitting]) => (
            <Button
              type="submit"
              disabled={!canSubmit || isSubmitting || isPending}
            >
              {isSubmitting || isPending ? (
                <>
                  <Loader2 className="animate-spin" />
                  Đang lưu
                </>
              ) : (
                <>
                  <Save />
                  Lưu thay đổi
                </>
              )}
            </Button>
          )}
        </form.Subscribe>
      </div>
    </form>
  );
}
