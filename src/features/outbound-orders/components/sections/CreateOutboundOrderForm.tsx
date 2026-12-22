import { AltArrowLeft, AltArrowRight, CheckCircle } from '@solar-icons/react';
import { revalidateLogic, useField } from '@tanstack/react-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Key } from 'react-aria-components';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { businessPartnerQueryOptions } from '@/features/business-partners/api';
import { createOutboundOrder } from '@/features/outbound-orders/api/server-functions/create-outbound-order.api';
import { CreateOutboundOrderConfirmSection } from '@/features/outbound-orders/components/sections/CreateOutboundOrderConfirmSection';
import { CreateOutboundOrderItemsSection } from '@/features/outbound-orders/components/sections/CreateOutboundOrderItemsSection';
import { CreateOutboundOrderPickerSection } from '@/features/outbound-orders/components/sections/CreateOutboundOrderPickerSection';
import type { CreateOutboundOrderWizardTab } from '@/features/outbound-orders/components/sections/CreateOutboundOrderTabs';
import {
  CreateOutboundOrderTabs,
  wizardTabs,
} from '@/features/outbound-orders/components/sections/CreateOutboundOrderTabs';
import { selectDefaultDeliveryInfo } from '@/features/outbound-orders/constants/select-default-delivery-info';
import {
  createOutboundOrderFormDefaultValues,
  createOutboundOrderSchema,
} from '@/features/outbound-orders/schemas/create-outbound-order.schema';
import { useAppForm } from '@/hooks/use-app-form';
import { useAutoFocusFirstField } from '@/hooks/use-autofocus-first-field';

// Vỏ wizard "Tạo phiếu giao hàng" (DO) — rập khuôn CreateOutsourcingReceiptForm.tsx, 3 tab.
// POST /outbound-orders trả về void (không có mã phiếu để hiện lại), nên không có dialog thành
// công — chỉ toast rồi điều hướng thẳng về danh sách.
export function CreateOutboundOrderForm() {
  const navigate = useNavigate({ from: '/manage/outbound-orders/create' });
  const queryClient = useQueryClient();
  const createOutboundOrderFn = useServerFn(createOutboundOrder);

  const [tab, setTab] = useState<CreateOutboundOrderWizardTab>('picker');

  const { mutateAsync: create, isPending } = useMutation({
    mutationFn: createOutboundOrderFn,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['outbound-orders'] });
      toast.success('Đã tạo phiếu giao hàng (DO)');
      await navigate({
        to: '/manage/outbound-orders',
        search: { page: 1, limit: 20 },
      });
    },
    onError: (error) => toast.error(error.message),
  });

  const form = useAppForm({
    defaultValues: createOutboundOrderFormDefaultValues,
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: createOutboundOrderSchema,
    },
    onSubmit: ({ value }) => create({ data: value }).catch(() => undefined),
  });

  // Khách hàng của phiếu do bước ① suy ra từ dòng đầu tiên đã chọn. Đổi sang khách khác thì ghi đè
  // địa chỉ giao/người nhận/điện thoại theo khách đó (tránh giữ thông tin của khách cũ); người dùng
  // vẫn sửa tay được vì effect chỉ chạy khi thông tin mặc định của khách đổi.
  const partnerId = useField({ form, name: 'partnerId' }).state.value;
  const { data: partner } = useQuery({
    ...businessPartnerQueryOptions(partnerId),
    enabled: Boolean(partnerId),
  });
  const defaultDeliveryInfo = partner
    ? selectDefaultDeliveryInfo(partner)
    : undefined;
  const defaultDeliveryAddress = defaultDeliveryInfo?.deliveryAddress;
  const defaultReceiverName = defaultDeliveryInfo?.receiverName;
  const defaultReceiverPhone = defaultDeliveryInfo?.receiverPhone;

  useEffect(() => {
    if (
      defaultDeliveryAddress === undefined ||
      defaultReceiverName === undefined ||
      defaultReceiverPhone === undefined
    ) {
      return;
    }
    form.setFieldValue('deliveryAddress', defaultDeliveryAddress);
    form.setFieldValue('receiverName', defaultReceiverName);
    form.setFieldValue('receiverPhone', defaultReceiverPhone);
  }, [form, defaultDeliveryAddress, defaultReceiverName, defaultReceiverPhone]);

  // RAC's onSelectionChange returns a `Key` (string | number); `find` narrows it back
  // without a cast, and an unrecognised value simply doesn't switch tabs.
  function handleTabChange(key: Key) {
    const nextTab = wizardTabs.find((item) => item.value === String(key));

    if (nextTab) {
      setTab(nextTab.value);
    }
  }

  const tabIndex = wizardTabs.findIndex((t) => t.value === tab);
  const prevTab = tabIndex > 0 ? wizardTabs[tabIndex - 1] : undefined;
  const nextTab =
    tabIndex < wizardTabs.length - 1 ? wizardTabs[tabIndex + 1] : undefined;

  const formRef = useAutoFocusFirstField<HTMLFormElement>();

  return (
    <form
      ref={formRef}
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (form.state.isSubmitting) return;
        form.handleSubmit();
      }}
      noValidate
    >
      <div className="overflow-hidden rounded-lg bg-card shadow-card">
        <Tabs value={tab} onValueChange={handleTabChange} className="gap-0">
          <form.Subscribe
            selector={(state) => ({
              hasItems: state.values.items.length > 0,
              hasOrderInfo: Boolean(
                state.values.fulfillmentDate && state.values.fulfillmentType,
              ),
              // A line needs OK + NG delivered quantity above 0 (same rule as the schema).
              hasDeliveredQuantities: state.values.items.every(
                (item) => (item.quantity ?? 0) + item.ngQuantity > 0,
              ),
            })}
          >
            {({ hasItems, hasOrderInfo, hasDeliveredQuantities }) => (
              <CreateOutboundOrderTabs
                canGoToItems={hasItems}
                canGoToConfirm={
                  hasItems && hasOrderInfo && hasDeliveredQuantities
                }
              />
            )}
          </form.Subscribe>

          <TabsContent value="picker" className="m-0 outline-none">
            <CreateOutboundOrderPickerSection
              form={form}
              disabled={isPending}
            />
          </TabsContent>
          <TabsContent value="items" className="m-0 outline-none">
            <CreateOutboundOrderItemsSection form={form} disabled={isPending} />
          </TabsContent>
          <TabsContent value="confirm" className="m-0 outline-none">
            <CreateOutboundOrderConfirmSection form={form} />
          </TabsContent>
        </Tabs>

        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5">
          {prevTab ? (
            <Button
              type="button"
              variant="ghost"
              className="text-muted-foreground hover:text-foreground"
              disabled={isPending}
              onClick={() => setTab(prevTab.value)}
            >
              <AltArrowLeft className="size-4" />
              Quay lại
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              className="text-muted-foreground hover:text-foreground"
              disabled={isPending}
              onClick={() =>
                void navigate({
                  to: '/manage/outbound-orders',
                  search: { page: 1, limit: 20 },
                })
              }
            >
              Thoát
            </Button>
          )}

          {nextTab ? (
            <form.Subscribe
              selector={(state) => ({
                hasItems: state.values.items.length > 0,
                hasOrderInfo: Boolean(
                  state.values.fulfillmentDate && state.values.fulfillmentType,
                ),
                hasDeliveredQuantities: state.values.items.every(
                  (item) => (item.quantity ?? 0) + item.ngQuantity > 0,
                ),
              })}
            >
              {({ hasItems, hasOrderInfo, hasDeliveredQuantities }) => {
                const canAdvance =
                  tab === 'picker'
                    ? hasItems
                    : hasItems && hasOrderInfo && hasDeliveredQuantities;

                return (
                  <Button
                    type="button"
                    disabled={!canAdvance}
                    onClick={() => setTab(nextTab.value)}
                  >
                    Tiếp theo: {nextTab.label}
                    <AltArrowRight className="size-4" />
                  </Button>
                );
              }}
            </form.Subscribe>
          ) : (
            <form.Subscribe
              selector={(state) => ({
                canSubmit: state.canSubmit,
                isSubmitting: state.isSubmitting,
              })}
            >
              {({ canSubmit, isSubmitting }) => (
                <Button
                  type="button"
                  disabled={!canSubmit || isSubmitting || isPending}
                  onClick={() => {
                    if (form.state.isSubmitting) return;
                    form.handleSubmit();
                  }}
                >
                  {isSubmitting || isPending ? (
                    <>
                      <Loader2 className="animate-spin" />
                      Đang tạo phiếu
                    </>
                  ) : (
                    <>
                      <CheckCircle className="size-4" />
                      Xác nhận tạo phiếu
                    </>
                  )}
                </Button>
              )}
            </form.Subscribe>
          )}
        </div>
      </div>
    </form>
  );
}
