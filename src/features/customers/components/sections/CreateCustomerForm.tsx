import { revalidateLogic } from '@tanstack/react-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { ArrowRight, FileText, Loader2, RotateCcw } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { createCustomer } from '@/features/customers/api/server-functions/create-customer.api';
import { CreateCustomerContactsSection } from '@/features/customers/components/sections/CreateCustomerContactsSection';
import { CreateCustomerInfoSection } from '@/features/customers/components/sections/CreateCustomerInfoSection';
import type { CreateCustomerSchema } from '@/features/customers/schemas/create-customer.schema';
import {
  createCustomerFormDefaultValues,
  createCustomerSchema,
} from '@/features/customers/schemas/create-customer.schema';
import { useAppForm } from '@/hooks/use-app-form';
import { useAutoFocusFirstField } from '@/hooks/use-autofocus-first-field';
import { restoreFormDraft, useFormDraft } from '@/hooks/use-form-draft';

export function CreateCustomerForm() {
  const navigate = useNavigate({ from: '/manage/customers/create/' });
  const queryClient = useQueryClient();
  const createCustomerFn = useServerFn(createCustomer);

  const { draft, saveDraft, clearDraft } = useFormDraft<CreateCustomerSchema>(
    'qlsx:draft:create-customer',
  );
  const draftRestoredRef = useRef(false);

  const { mutateAsync: create, isPending } = useMutation({
    mutationFn: (value: CreateCustomerSchema) =>
      createCustomerFn({ data: value }),
    onSuccess: async () => {
      clearDraft();
      await queryClient.invalidateQueries({ queryKey: ['customers'] });
      await navigate({
        to: '/manage/customers',
        search: { page: 1, limit: 10 },
      });
    },
    onError: (error) => toast.error(error.message),
  });

  const form = useAppForm({
    defaultValues: createCustomerFormDefaultValues,
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: createCustomerSchema,
    },
    onSubmit: ({ value }) => create(value).catch(() => undefined),
  });

  // Auto-restore a saved draft into the form once, after localStorage hydrates.
  useEffect(() => {
    if (!draftRestoredRef.current && draft) {
      draftRestoredRef.current = true;
      restoreFormDraft(form, draft);
    }
  }, [draft, form]);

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
        <CreateCustomerInfoSection form={form} disabled={isPending} />

        <CreateCustomerContactsSection form={form} disabled={isPending} />

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-4 sm:px-5">
          <Button
            type="button"
            variant="ghost"
            className="text-muted-foreground hover:text-foreground"
            disabled={isPending}
            onClick={() =>
              void navigate({
                to: '/manage/customers',
                search: { page: 1, limit: 10 },
              })
            }
          >
            Thoát
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              disabled={isPending}
              onClick={() => {
                form.reset();
                restoreFormDraft(form, createCustomerFormDefaultValues);
                clearDraft();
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
                      Tiếp tục
                      <ArrowRight />
                    </>
                  )}
                </Button>
              )}
            </form.Subscribe>
          </div>
        </div>
      </div>
    </form>
  );
}
