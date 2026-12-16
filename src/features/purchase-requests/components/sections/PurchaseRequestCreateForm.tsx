import { revalidateLogic, useField } from '@tanstack/react-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import {
  ArrowLeft,
  ArrowRight,
  FileText,
  Loader2,
  RotateCcw,
  Save,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Key } from 'react-aria-components';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { currentUserQueryOptions } from '@/features/auth/api';
import { createPurchaseRequest } from '@/features/purchase-requests/api/server-functions/create-purchase-request.api';
import { PurchaseRequestCreateHeaderSection } from '@/features/purchase-requests/components/sections/PurchaseRequestCreateHeaderSection';
import { PurchaseRequestCreateQuantitySection } from '@/features/purchase-requests/components/sections/PurchaseRequestCreateQuantitySection';
import type { PurchaseRequestCreateWizardStep } from '@/features/purchase-requests/components/sections/PurchaseRequestCreateStepsTabs';
import {
  PurchaseRequestCreateStepsTabs,
  purchaseRequestCreateStepItems,
} from '@/features/purchase-requests/components/sections/PurchaseRequestCreateStepsTabs';
import { PurchaseRequestCreateSupplyPickerSection } from '@/features/purchase-requests/components/sections/PurchaseRequestCreateSupplyPickerSection';
import type { CreatePurchaseRequestSchema } from '@/features/purchase-requests/schemas/create-purchase-request.schema';
import {
  createPurchaseRequestFormDefaultValues,
  createPurchaseRequestSchema,
} from '@/features/purchase-requests/schemas/create-purchase-request.schema';
import { useAppForm } from '@/hooks/use-app-form';
import { useAutoFocusFirstField } from '@/hooks/use-autofocus-first-field';
import { restoreFormDraft, useFormDraft } from '@/hooks/use-form-draft';
import { getStepNav } from '@/lib/wizard-steps';

export function PurchaseRequestCreateForm() {
  const navigate = useNavigate({ from: '/manage/purchase-requests/create' });
  const queryClient = useQueryClient();
  const createPurchaseRequestFn = useServerFn(createPurchaseRequest);

  // Phòng ban mặc định = phòng ban của người đang đăng nhập (hồ sơ đã được nạp sẵn ở layout
  // `(authed)`), vẫn đổi được ở ô Phòng ban.
  const { data: currentUser } = useQuery(currentUserQueryOptions);
  const defaultValues = {
    ...createPurchaseRequestFormDefaultValues,
    departmentId: currentUser?.departmentId ?? '',
  };

  // -v2: the item shape changed (itemLabel → itemCode/itemName/itemUnit/minStock, for the
  // picker-table redesign) — a v1 key would let restoreFormDraft() write a stale-shaped draft
  // into the form (it doesn't validate against the current schema on restore), showing "—" for
  // every supply's name. Renaming the key lets old drafts harmlessly expire, same idiom as
  // create-purchase-quotation-v2.
  const { draft, saveDraft, clearDraft } =
    useFormDraft<CreatePurchaseRequestSchema>(
      'qlsx:draft:create-purchase-request-v3',
    );
  const draftRestoredRef = useRef(false);

  // Trả về void (giống createOrder/createInventoryReceipt) — backend không trả id nên điều hướng
  // về danh sách, không vào thẳng trang chi tiết vừa tạo.
  const { mutateAsync: create, isPending } = useMutation({
    mutationFn: (value: CreatePurchaseRequestSchema) =>
      createPurchaseRequestFn({ data: value }),
    onSuccess: async () => {
      clearDraft();
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['purchase-requests'] }),
        queryClient.invalidateQueries({ queryKey: ['reports'] }),
      ]);
      toast.success('Đã tạo đề xuất mua hàng');
      await navigate({
        to: '/manage/purchase-requests',
        search: { page: 1, limit: 10 },
      });
    },
    onError: (error) => toast.error(error.message),
  });

  const form = useAppForm({
    defaultValues,
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: createPurchaseRequestSchema,
    },
    onSubmit: ({ value }) => create(value).catch(() => undefined),
  });

  const [step, setStep] = useState<PurchaseRequestCreateWizardStep>('supplies');
  const canGoToQuantities =
    useField({ form, name: 'items' }).state.value.length > 0;

  // RAC's onSelectionChange returns a `Key` (string | number); `find` narrows it back
  // without a cast, and an unrecognised value simply doesn't switch steps.
  function handleStepChange(key: Key) {
    const nextStep = purchaseRequestCreateStepItems.find(
      (item) => item.value === String(key),
    );

    if (nextStep) {
      setStep(nextStep.value);
    }
  }

  // Auto-restore a saved draft into the form once, after localStorage hydrates. Always resumes
  // on step 1 (even if the draft already had vật tư picked) — the picker re-shows them
  // pre-checked, so resuming still asks the user to confirm the selection before step 2, same
  // gate a fresh form goes through.
  useEffect(() => {
    if (!draftRestoredRef.current && draft) {
      draftRestoredRef.current = true;
      // Bản nháp cũ có thể chưa chọn phòng ban — giữ phòng ban mặc định của người dùng.
      restoreFormDraft(form, {
        ...draft,
        departmentId: draft.departmentId || defaultValues.departmentId,
      });
    }
  }, [draft, form, defaultValues.departmentId]);

  const { prevStep, prevLabel, nextStep, nextLabel } = getStepNav(
    purchaseRequestCreateStepItems,
    step,
  );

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
      className="space-y-6"
    >
      <div className="overflow-hidden rounded-lg bg-card shadow-card">
        <Tabs value={step} onValueChange={handleStepChange} className="gap-0">
          <PurchaseRequestCreateStepsTabs
            canGoToQuantities={canGoToQuantities}
          />

          <TabsContent value="supplies" className="m-0 outline-none">
            <PurchaseRequestCreateSupplyPickerSection
              form={form}
              disabled={isPending}
            />
          </TabsContent>
          <TabsContent value="quantities" className="m-0 outline-none">
            <PurchaseRequestCreateHeaderSection
              form={form}
              disabled={isPending}
            />
            <div className="border-t border-border">
              <PurchaseRequestCreateQuantitySection
                form={form}
                disabled={isPending}
              />
            </div>
          </TabsContent>
        </Tabs>

        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5">
          {prevStep ? (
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
          ) : (
            <Button
              type="button"
              variant="ghost"
              className="text-muted-foreground hover:text-foreground"
              onClick={() =>
                void navigate({
                  to: '/manage/purchase-requests',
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
              disabled={!canGoToQuantities}
              onClick={() => setStep(nextStep)}
            >
              {nextLabel}
              <ArrowRight className="size-4" />
            </Button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                disabled={isPending}
                onClick={() => {
                  form.reset();
                  restoreFormDraft(form, defaultValues);
                  clearDraft();
                  setStep('supplies');
                }}
              >
                <RotateCcw className="size-4" />
                Đặt lại
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => {
                  saveDraft(form.state.values);
                  toast.success('Đã lưu nháp');
                }}
              >
                <FileText className="size-4" />
                Lưu nháp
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
                        Tạo đề xuất
                      </>
                    )}
                  </Button>
                )}
              </form.Subscribe>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
