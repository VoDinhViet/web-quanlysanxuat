import {
  AltArrowLeft,
  AltArrowRight,
  Diskette,
  FileText,
  Restart,
} from '@solar-icons/react';
import { revalidateLogic } from '@tanstack/react-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Loader2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Key } from 'react-aria-components';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { createPurchaseQuotation } from '@/features/purchase-quotations/api/server-functions/create-purchase-quotation.api';
import { CreateQuotationItemsPickerSection } from '@/features/purchase-quotations/components/sections/CreateQuotationItemsPickerSection';
import type { CreateQuotationWizardStep } from '@/features/purchase-quotations/components/sections/CreateQuotationStepsTabs';
import {
  CreateQuotationStepsTabs,
  createQuotationStepItems,
} from '@/features/purchase-quotations/components/sections/CreateQuotationStepsTabs';
import { CreateQuotationSuppliersSection } from '@/features/purchase-quotations/components/sections/CreateQuotationSuppliersSection';
import type { CreateQuotationFormSchema } from '@/features/purchase-quotations/schemas/create-purchase-quotation.schema';
import {
  createQuotationFormDefaultValues,
  createQuotationFormSchema,
} from '@/features/purchase-quotations/schemas/create-purchase-quotation.schema';
import { useAppForm } from '@/hooks/use-app-form';
import { useAutoFocusFirstField } from '@/hooks/use-autofocus-first-field';
import { restoreFormDraft, useFormDraft } from '@/hooks/use-form-draft';
import { getStepNav } from '@/lib/wizard-steps';

export function CreateQuotationForm() {
  const navigate = useNavigate({ from: '/manage/purchase-quotations/create' });
  const queryClient = useQueryClient();
  const createQuotationFn = useServerFn(createPurchaseQuotation);

  const { draft, saveDraft, clearDraft } =
    useFormDraft<CreateQuotationFormSchema>(
      'qlsx:draft:create-purchase-quotation-v4',
    );
  const draftRestoredRef = useRef(false);

  const { mutateAsync: create, isPending } = useMutation({
    mutationFn: (value: CreateQuotationFormSchema) =>
      createQuotationFn({ data: value }),
    onSuccess: async () => {
      clearDraft();
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['purchase-quotations'] }),
        queryClient.invalidateQueries({ queryKey: ['purchase-requests'] }),
        queryClient.invalidateQueries({ queryKey: ['purchase-ledger'] }),
        queryClient.invalidateQueries({ queryKey: ['reports'] }),
      ]);
      toast.success('Đã tạo RFQ');
      await navigate({
        to: '/manage/purchase-quotations',
        search: { page: 1, limit: 10 },
      });
    },
    onError: (error) => toast.error(error.message),
  });

  const form = useAppForm({
    defaultValues: createQuotationFormDefaultValues,
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: createQuotationFormSchema,
    },
    onSubmit: ({ value }) => create(value).catch(() => undefined),
    onSubmitInvalid: () =>
      toast.error('Vui lòng kiểm tra lại thông tin đã nhập trước khi tạo RFQ.'),
  });

  const [step, setStep] = useState<CreateQuotationWizardStep>('items');

  // RAC's onSelectionChange returns a `Key` (string | number); `find` narrows it back
  // without a cast, and an unrecognised value simply doesn't switch steps.
  function handleStepChange(key: Key) {
    const nextStep = createQuotationStepItems.find(
      (item) => item.value === String(key),
    );

    if (nextStep) {
      setStep(nextStep.value);
    }
  }

  // Auto-restore a saved draft into the form once, after localStorage hydrates. Always resumes on
  // step 1 (even if the draft already had items picked) — the picker re-shows them pre-checked,
  // so resuming still asks the user to confirm the selection before step 2, same gate a fresh
  // form goes through.
  useEffect(() => {
    if (!draftRestoredRef.current && draft) {
      draftRestoredRef.current = true;
      restoreFormDraft(form, draft);
    }
  }, [draft, form]);

  const { prevStep, prevLabel, nextStep, nextLabel } = getStepNav(
    createQuotationStepItems,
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
          <form.Subscribe selector={(state) => state.values.items.length}>
            {(itemCount) => (
              <CreateQuotationStepsTabs canGoToSuppliers={itemCount > 0} />
            )}
          </form.Subscribe>

          <TabsContent value="items" className="m-0 outline-none">
            <CreateQuotationItemsPickerSection
              form={form}
              disabled={isPending}
            />
          </TabsContent>
          <TabsContent value="suppliers" className="m-0 outline-none">
            <CreateQuotationSuppliersSection form={form} disabled={isPending} />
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
              <AltArrowLeft className="size-4" />
              {prevLabel}
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              className="text-muted-foreground hover:text-foreground"
              onClick={() =>
                void navigate({
                  to: '/manage/purchase-quotations',
                  search: { page: 1, limit: 10 },
                })
              }
            >
              Thoát
            </Button>
          )}

          {nextStep ? (
            <form.Subscribe selector={(state) => state.values.items.length}>
              {(itemCount) => (
                <Button
                  type="button"
                  disabled={itemCount === 0}
                  onClick={() => setStep(nextStep)}
                >
                  {nextLabel}
                  <AltArrowRight className="size-4" />
                </Button>
              )}
            </form.Subscribe>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                disabled={isPending}
                onClick={() => {
                  form.reset();
                  restoreFormDraft(form, createQuotationFormDefaultValues);
                  clearDraft();
                  setStep('items');
                }}
              >
                <Restart className="size-4" />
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
                        Đang tạo
                      </>
                    ) : (
                      <>
                        <Diskette />
                        Tạo RFQ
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
