import { AltArrowLeft, AltArrowRight, CheckCircle } from '@solar-icons/react';
import { revalidateLogic, useStore } from '@tanstack/react-form';
import { useNavigate } from '@tanstack/react-router';
import { Loader2, Save } from 'lucide-react';
import { useState } from 'react';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { CreateFinishedGoodsReceiptHelpPanel } from '@/features/inventory-receipts/components/composites/CreateFinishedGoodsReceiptHelpPanel';
import { CreateFinishedGoodsReceiptConfirmSection } from '@/features/inventory-receipts/components/sections/CreateFinishedGoodsReceiptConfirmSection';
import { CreateFinishedGoodsReceiptHeaderSection } from '@/features/inventory-receipts/components/sections/CreateFinishedGoodsReceiptHeaderSection';
import { CreateFinishedGoodsReceiptItemsSection } from '@/features/inventory-receipts/components/sections/CreateFinishedGoodsReceiptItemsSection';
import { CreateFinishedGoodsReceiptPickerSection } from '@/features/inventory-receipts/components/sections/CreateFinishedGoodsReceiptPickerSection';
import type { FinishedGoodsReceiptWizardStep } from '@/features/inventory-receipts/components/sections/CreateFinishedGoodsReceiptStepsTabs';
import {
  CreateFinishedGoodsReceiptStepsTabs,
  finishedGoodsReceiptStepItems,
} from '@/features/inventory-receipts/components/sections/CreateFinishedGoodsReceiptStepsTabs';
import { getReceiptDateRange } from '@/features/inventory-receipts/constants/receipt-date';
import { useCreateFinishedGoodsReceipt } from '@/features/inventory-receipts/hooks/use-create-finished-goods-receipt';
import {
  createFinishedGoodsReceiptFormDefaultValues,
  createFinishedGoodsReceiptSchema,
} from '@/features/inventory-receipts/schemas/create-finished-goods-receipt.schema';
import { useAppForm } from '@/hooks/use-app-form';
import { getStepNav } from '@/lib/wizard-steps';

// Vỏ wizard nhập kho thành phẩm thủ công — 3 bước: Thông tin chung (ngày, lý do) → Chọn thành phẩm → Nhập số lượng &
// Xác nhận, cùng khuôn CreateInventoryReceiptOtherForm.tsx nhưng độc lập với các làn nhập vật tư. Bước ② mở khoá khi đã có
// ngày nhập + lý do.
export function CreateFinishedGoodsReceiptForm() {
  const navigate = useNavigate({
    from: '/manage/finished-goods-receipts/create-receipt',
  });
  const { submit, isPending, shouldConfirmRef } =
    useCreateFinishedGoodsReceipt();

  const form = useAppForm({
    defaultValues: {
      ...createFinishedGoodsReceiptFormDefaultValues,
      receiptDate: getReceiptDateRange().max,
    },
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: createFinishedGoodsReceiptSchema,
    },
    onSubmit: ({ value }) => submit(value).catch(() => undefined),
  });

  const [step, setStep] = useState<FinishedGoodsReceiptWizardStep>('info');

  const hasInfo = useStore(
    form.store,
    (state) =>
      Boolean(state.values.receiptDate) && Boolean(state.values.reason),
  );
  const hasItems = useStore(
    form.store,
    (state) => state.values.items.length > 0,
  );

  function handleStepValueChange(value: unknown) {
    const nextStep = finishedGoodsReceiptStepItems.find(
      (item) => item.value === value,
    );

    if (nextStep) {
      setStep(nextStep.value);
    }
  }

  const { prevStep, prevLabel, nextStep, nextLabel } = getStepNav(
    finishedGoodsReceiptStepItems,
    step,
  );

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (form.state.isSubmitting) return;
        // Enter trong ô nhập chỉ lưu nháp, không xác nhận phiếu.
        shouldConfirmRef.current = false;
        form.handleSubmit();
      }}
      noValidate
      className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_20rem]"
    >
      <div className="overflow-hidden rounded-lg bg-card shadow-card">
        <Tabs
          value={step}
          onValueChange={handleStepValueChange}
          className="gap-0"
        >
          <CreateFinishedGoodsReceiptStepsTabs
            canGoToPicker={hasInfo}
            canGoToItems={hasInfo && hasItems}
          />

          <TabsContent value="info" className="m-0 outline-none">
            <CreateFinishedGoodsReceiptHeaderSection
              form={form}
              disabled={isPending}
            />
          </TabsContent>
          <TabsContent value="picker" className="m-0 outline-none">
            <CreateFinishedGoodsReceiptPickerSection
              form={form}
              disabled={isPending}
            />
          </TabsContent>
          <TabsContent value="items" className="m-0 outline-none">
            <CreateFinishedGoodsReceiptItemsSection
              form={form}
              disabled={isPending}
            />
            <CreateFinishedGoodsReceiptConfirmSection
              form={form}
              disabled={isPending}
            />
          </TabsContent>
        </Tabs>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-4 sm:px-5">
          {prevStep ? (
            <Button
              type="button"
              variant="ghost"
              className="text-muted-foreground hover:text-foreground"
              disabled={isPending}
              onClick={() => setStep(prevStep)}
            >
              <AltArrowLeft className="size-4" />
              {prevLabel}
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              className="text-muted-foreground hover:text-foreground"
              disabled={isPending}
              onClick={() =>
                void navigate({
                  to: '/manage/finished-goods-receipts',
                  search: { page: 1, limit: 10 },
                })
              }
            >
              Thoát
            </Button>
          )}

          {nextStep ? (
            <Button
              type="button"
              disabled={!(step === 'info' ? hasInfo : hasItems)}
              onClick={() => setStep(nextStep)}
            >
              {nextLabel}
              <AltArrowRight className="size-4" />
            </Button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => {
                  shouldConfirmRef.current = false;
                  if (form.state.isSubmitting) return;
                  form.handleSubmit();
                }}
              >
                <Save className="size-4" />
                Lưu nháp (Draft)
              </Button>

              {/* Xác nhận phiếu cần quyền cập nhật; chỉ có quyền tạo thì dừng ở Lưu nháp. */}
              <PermissionGate permission="finished-goods-receipts:update">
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
                        shouldConfirmRef.current = true;
                        if (form.state.isSubmitting) return;
                        form.handleSubmit();
                      }}
                    >
                      {isSubmitting || isPending ? (
                        <>
                          <Loader2 className="animate-spin" />
                          Đang xử lý
                        </>
                      ) : (
                        <>
                          <CheckCircle className="size-4" />
                          Xác nhận (Chờ nhập kho)
                        </>
                      )}
                    </Button>
                  )}
                </form.Subscribe>
              </PermissionGate>
            </div>
          )}
        </div>
      </div>

      <CreateFinishedGoodsReceiptHelpPanel />
    </form>
  );
}
