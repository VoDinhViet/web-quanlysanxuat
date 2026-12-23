import type { DeepKeys } from '@tanstack/react-form';
import { revalidateLogic } from '@tanstack/react-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { format, parseISO } from 'date-fns';
import { ArrowLeft, ArrowRight, Loader2, Save } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { updateOrder } from '@/features/orders/api/server-functions/update-order.api';
import { UpdateOrderConfirmSection } from '@/features/orders/components/sections/UpdateOrderConfirmSection';
import { UpdateOrderInfoSection } from '@/features/orders/components/sections/UpdateOrderInfoSection';
import { UpdateOrderQuantitiesStep } from '@/features/orders/components/sections/UpdateOrderQuantitiesStep';
import { UpdateOrderSelectItemsStep } from '@/features/orders/components/sections/UpdateOrderSelectItemsStep';
import type { UpdateOrderWizardStep } from '@/features/orders/components/sections/UpdateOrderStepsTabs';
import {
  UpdateOrderStepsTabs,
  updateOrderStepItems,
} from '@/features/orders/components/sections/UpdateOrderStepsTabs';
import type { UpdateOrderSchema } from '@/features/orders/schemas/update-order.schema';
import { updateOrderSchema } from '@/features/orders/schemas/update-order.schema';
import { useAppForm } from '@/hooks/use-app-form';
import { vnZone } from '@/lib/time';
import type { OrderDetail, OrderItem } from '@/lib/types/order.type';
import { OrderStatus } from '@/lib/types/order.type';
import { getStepNav } from '@/lib/wizard-steps';

const stepFields: Record<UpdateOrderWizardStep, DeepKeys<UpdateOrderSchema>[]> =
  {
    info: [
      'orderId',
      'partnerId',
      'partnerPersonId',
      'assignedUserId',
      'status',
      'orderDate',
      'dueDate',
      'buyerPoNo',
      'consigneeAddress',
      'paymentTerm',
      'currency',
      'exchangeRate',
      'note',
      'internalNote',
    ],
    selectItems: [],
    itemQuantities: ['items'],
    confirm: [
      'discountType',
      'discountValue',
      'vatPercent',
      'shippingFee',
      'files',
    ],
  };

function getOrderDefaultValues(
  order: OrderDetail,
  items: OrderItem[],
): UpdateOrderSchema {
  return {
    orderId: order.id,
    partnerId: order.partner?.id ?? '',
    partnerPersonId: order.partnerPerson?.id ?? '',
    assignedUserId: order.assignedUser?.id ?? '',
    orderDate: format(parseISO(order.orderDate, { in: vnZone }), 'yyyy-MM-dd'),
    dueDate: order.dueDate
      ? format(parseISO(order.dueDate, { in: vnZone }), 'yyyy-MM-dd')
      : '',
    buyerPoNo: order.buyerPoNo ?? '',
    consigneeAddress: order.consigneeAddress ?? '',
    paymentTerm: order.paymentTerm ?? '',
    currency: order.currency,
    exchangeRate: order.exchangeRate,
    discountType: order.discountType,
    discountValue: order.discountValue,
    vatPercent: order.vatPercent,
    shippingFee: order.shippingFee,
    status:
      order.status === OrderStatus.REJECTED ? OrderStatus.DRAFT : order.status,
    note: order.note ?? '',
    internalNote: order.internalNote ?? '',
    items: items.map((item) => ({
      itemId: item.item.id,
      itemLabel: item.item.name,
      itemUnit: item.unit.name,
      itemRevision: item.item.revision,
      itemImageUrl: item.image?.url ?? '',
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      discountPercent: item.discountPercent,
      note: item.note ?? '',
      status: item.status,
    })),
    files: order.files.map((orderFile) => orderFile.file),
  };
}

type UpdateOrderFormProps = {
  order: OrderDetail;
  items: OrderItem[];
};

export function UpdateOrderForm({ order, items }: UpdateOrderFormProps) {
  const navigate = useNavigate({ from: '/manage/orders/$orderId/update' });
  const queryClient = useQueryClient();
  const updateOrderFn = useServerFn(updateOrder);

  const goToDetail = () =>
    void navigate({
      to: '/manage/orders/$orderId',
      params: { orderId: order.id },
    });

  const { mutateAsync: update, isPending } = useMutation({
    mutationFn: (value: UpdateOrderSchema) => updateOrderFn({ data: value }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['orders'] });
      toast.success('Đã cập nhật đơn hàng', {
        action: { label: 'Xem chi tiết', onClick: goToDetail },
      });
    },
    onError: (error) => toast.error(error.message),
  });

  const defaultValues = useMemo(
    () => getOrderDefaultValues(order, items),
    [order, items],
  );

  const form = useAppForm({
    defaultValues,
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: updateOrderSchema,
    },
    onSubmit: ({ value }) => update(value).catch(() => undefined),
  });

  const initialAssigneeOption = useMemo(
    () =>
      order.assignedUser
        ? { value: order.assignedUser.id, label: order.assignedUser.fullName }
        : undefined,
    [order.assignedUser],
  );

  const [step, setStep] = useState<UpdateOrderWizardStep>('info');

  function handleStepChange(value: string | null) {
    const nextStep = updateOrderStepItems.find((item) => item.value === value);
    if (nextStep) setStep(nextStep.value);
  }

  const { prevStep, prevLabel, nextStep, nextLabel } = getStepNav(
    updateOrderStepItems,
    step,
  );

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (form.state.isSubmitting) return;
        void form.handleSubmit().then(() => {
          if (form.state.isValid) return;

          const badStep = updateOrderStepItems.find((item) =>
            stepFields[item.value].some(
              (name) => (form.getFieldMeta(name)?.errors.length ?? 0) > 0,
            ),
          );
          if (badStep) setStep(badStep.value);
          else toast.error('Dữ liệu đơn hàng không hợp lệ');
        });
      }}
      noValidate
      className="overflow-hidden rounded-lg bg-card shadow-card"
    >
      <Tabs value={step} onValueChange={handleStepChange} className="gap-0">
        <UpdateOrderStepsTabs />

        <TabsContent value="info" className="m-0 outline-none">
          <UpdateOrderInfoSection
            form={form}
            disabled={isPending}
            orderCode={order.code}
            currentStatus={
              order.status === OrderStatus.REJECTED
                ? OrderStatus.DRAFT
                : order.status
            }
            initialAssigneeOption={initialAssigneeOption}
          />
        </TabsContent>
        <TabsContent value="selectItems" className="m-0 outline-none">
          <UpdateOrderSelectItemsStep form={form} />
        </TabsContent>
        <TabsContent value="itemQuantities" className="m-0 outline-none">
          <UpdateOrderQuantitiesStep form={form} disabled={isPending} />
        </TabsContent>
        <TabsContent value="confirm" className="m-0 outline-none">
          <UpdateOrderConfirmSection form={form} disabled={isPending} />
        </TabsContent>
      </Tabs>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-4 sm:px-5">
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            className="text-muted-foreground hover:text-foreground"
            disabled={isPending}
            onClick={goToDetail}
          >
            Xem chi tiết
          </Button>
          {prevStep && (
            <Button
              type="button"
              variant="ghost"
              className="text-muted-foreground hover:text-foreground"
              disabled={isPending}
              onClick={() => setStep(prevStep)}
            >
              <ArrowLeft className="size-4" />
              {prevLabel}
            </Button>
          )}
        </div>

        {nextStep ? (
          <Button
            type="button"
            disabled={isPending}
            onClick={() => setStep(nextStep)}
          >
            {nextLabel}
            <ArrowRight className="size-4" />
          </Button>
        ) : (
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
        )}
      </div>
    </form>
  );
}
