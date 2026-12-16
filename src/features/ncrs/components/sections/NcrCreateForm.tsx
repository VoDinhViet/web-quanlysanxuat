import { Layers, User } from '@solar-icons/react';
import { revalidateLogic } from '@tanstack/react-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { toast } from 'sonner';

import type { ComboboxOption } from '@/components/shared/composites/ComboboxField';
import type { RadioCardOption } from '@/components/shared/composites/RadioCardField';
import { RadioCardField } from '@/components/shared/composites/RadioCardField';
import { useGetBusinessPartnerOptions } from '@/features/business-partners/api';
import { createNcr } from '@/features/ncrs/api/server-functions/create-ncr.api';
import { NcrCreateSummaryCard } from '@/features/ncrs/components/composites/NcrCreateSummaryCard';
import { NcrCreateStepCard } from '@/features/ncrs/components/layouts/NcrCreateStepCard';
import { NcrDefectDetailsStep } from '@/features/ncrs/components/sections/NcrDefectDetailsStep';
import { NcrItemStep } from '@/features/ncrs/components/sections/NcrItemStep';
import { NcrOrderBusinessPartnerStep } from '@/features/ncrs/components/sections/NcrOrderBusinessPartnerStep';
import type { CreateNcrSchema } from '@/features/ncrs/schemas/create-ncr.schema';
import {
  createNcrFormDefaultValues,
  createNcrSchema,
} from '@/features/ncrs/schemas/create-ncr.schema';
import { useAppForm } from '@/hooks/use-app-form';
import { decimalFormatter } from '@/lib/currency';
import type { Item } from '@/lib/types/item.type';
import {
  NcrType,
  ncrTypeDescriptions,
  ncrTypeLabels,
} from '@/lib/types/ncr.type';
import type { Order } from '@/lib/types/order.type';

const typeCardOptions: RadioCardOption<NcrType>[] = [
  {
    value: NcrType.INTERNAL,
    label: ncrTypeLabels[NcrType.INTERNAL],
    description: ncrTypeDescriptions[NcrType.INTERNAL],
    icon: Layers,
    activeClassName: 'border-primary',
    chipClassName: 'bg-info-soft text-info-ink',
    badgeClassName: 'bg-primary text-primary-foreground',
  },
  {
    value: NcrType.PARTNER,
    label: ncrTypeLabels[NcrType.PARTNER],
    description: ncrTypeDescriptions[NcrType.PARTNER],
    icon: User,
    activeClassName: 'border-primary',
    chipClassName: 'bg-warning-soft text-warning-ink',
    badgeClassName: 'bg-primary text-primary-foreground',
  },
];

// Manual NCR-NB / NCR-KH. NCR-NB from an OQC sàng lọc is created by the backend, never here.
export function NcrCreateForm() {
  const navigate = useNavigate({ from: '/manage/ncrs/create' });
  const queryClient = useQueryClient();
  const createNcrFn = useServerFn(createNcr);

  const [selectedItem, setSelectedItem] = useState<Item>();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedPartner, setSelectedPartner] = useState<ComboboxOption>();
  const partner = useGetBusinessPartnerOptions();

  const { mutateAsync: create, isPending } = useMutation({
    mutationFn: (value: CreateNcrSchema) => createNcrFn({ data: value }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['ncrs'] }),
        queryClient.invalidateQueries({
          queryKey: ['reports', 'pending-approvals'],
        }),
      ]);
      toast.success('Đã tạo NCR');
      await navigate({ to: '/manage/ncrs', search: { page: 1, limit: 10 } });
    },
    onError: (error) => toast.error(error.message),
  });

  const form = useAppForm({
    defaultValues: createNcrFormDefaultValues,
    validationLogic: revalidateLogic(),
    validators: { onDynamic: createNcrSchema },
    onSubmit: ({ value }) => create(value).catch(() => undefined),
  });

  function handleItemChange(item: Item | undefined) {
    setSelectedItem(item);
    // The order list belongs to one product, so a stale pick must not outlive it.
    form.setFieldValue('orderId', '');
    setSelectedOrder(null);
  }

  function handleOrderSelect(order: Order | null) {
    form.setFieldValue('orderId', order?.id ?? '');
    setSelectedOrder(order);
    if (!order?.partner) return;
    form.setFieldValue('partnerId', order.partner.id);
    setSelectedPartner({
      value: order.partner.id,
      label: order.partner.name,
    });
  }

  function handlePartnerChange(partnerId: string) {
    setSelectedPartner(
      partner.options.find((option) => option.value === partnerId),
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (form.state.isSubmitting) return;
        form.handleSubmit();
      }}
      noValidate
    >
      <form.Subscribe selector={(state) => state.values}>
        {(values) => (
          <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
            <div className="flex flex-col gap-4">
              <NcrCreateStepCard
                step={1}
                title="Loại NCR"
                description="NCR nội bộ hay phản hồi từ khách hàng"
                isDone
              >
                <form.Field name="type">
                  {(field) => (
                    <RadioCardField
                      field={field}
                      options={typeCardOptions}
                      disabled={isPending}
                    />
                  )}
                </form.Field>
              </NcrCreateStepCard>

              <NcrItemStep
                form={form}
                disabled={isPending}
                selectedItem={selectedItem}
                onItemChange={handleItemChange}
              />

              <NcrOrderBusinessPartnerStep
                form={form}
                disabled={isPending}
                isPartnerNcr={values.type === NcrType.PARTNER}
                selectedItem={selectedItem}
                selectedPartner={selectedPartner}
                orderId={values.orderId}
                isDone={values.orderId !== '' || values.partnerId !== ''}
                partnerPicker={partner}
                onOrderSelect={handleOrderSelect}
                onPartnerChange={handlePartnerChange}
              />

              <NcrDefectDetailsStep
                form={form}
                disabled={isPending}
                isPartnerNcr={values.type === NcrType.PARTNER}
                unitName={selectedItem?.unit.name}
                isDone={
                  values.ngQty !== undefined ||
                  values.departmentId !== '' ||
                  values.defectDescription !== ''
                }
              />
            </div>

            <NcrCreateSummaryCard
              typeLabel={ncrTypeLabels[values.type]}
              itemLabel={
                selectedItem && `${selectedItem.code} — ${selectedItem.name}`
              }
              orderCode={values.orderId ? selectedOrder?.code : undefined}
              partnerName={
                values.partnerId ? selectedPartner?.label : undefined
              }
              ngQtyLabel={
                values.ngQty === undefined
                  ? undefined
                  : `${decimalFormatter.format(values.ngQty)} ${selectedItem?.unit.name ?? ''}`.trim()
              }
              isPending={isPending}
            />
          </div>
        )}
      </form.Subscribe>
    </form>
  );
}
