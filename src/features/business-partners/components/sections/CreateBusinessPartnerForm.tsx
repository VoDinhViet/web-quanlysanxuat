import { revalidateLogic } from '@tanstack/react-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { ArrowRight, FileText, Loader2, RotateCcw } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { createBusinessPartner } from '@/features/business-partners/api/server-functions/create-business-partner.api';
import { CreateBusinessPartnerInfoSection } from '@/features/business-partners/components/sections/CreateBusinessPartnerInfoSection';
import { CreatePartnerPeopleSection } from '@/features/business-partners/components/sections/CreatePartnerPeopleSection';
import type { CreateBusinessPartnerSchema } from '@/features/business-partners/schemas/create-business-partner.schema';
import {
  createBusinessPartnerFormDefaultValues,
  createBusinessPartnerSchema,
} from '@/features/business-partners/schemas/create-business-partner.schema';
import { useAppForm } from '@/hooks/use-app-form';
import { useAutoFocusFirstField } from '@/hooks/use-autofocus-first-field';
import { restoreFormDraft, useFormDraft } from '@/hooks/use-form-draft';

export function CreateBusinessPartnerForm() {
  const navigate = useNavigate({ from: '/manage/business-partners/create/' });
  const queryClient = useQueryClient();
  const createBusinessPartnerFn = useServerFn(createBusinessPartner);

  const { draft, saveDraft, clearDraft } =
    useFormDraft<CreateBusinessPartnerSchema>(
      'qlsx:draft:create-business-partner',
    );
  const draftRestoredRef = useRef(false);

  const { mutateAsync: create, isPending } = useMutation({
    mutationFn: (value: CreateBusinessPartnerSchema) =>
      createBusinessPartnerFn({ data: value }),
    onSuccess: async () => {
      clearDraft();
      await queryClient.invalidateQueries({ queryKey: ['business-partners'] });
      await navigate({
        to: '/manage/business-partners',
        search: { page: 1, limit: 10 },
      });
    },
    onError: (error) => toast.error(error.message),
  });

  const form = useAppForm({
    defaultValues: createBusinessPartnerFormDefaultValues,
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: createBusinessPartnerSchema,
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
        <CreateBusinessPartnerInfoSection form={form} disabled={isPending} />

        <CreatePartnerPeopleSection form={form} disabled={isPending} />

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-4 sm:px-5">
          <Button
            type="button"
            variant="ghost"
            className="text-muted-foreground hover:text-foreground"
            disabled={isPending}
            onClick={() =>
              void navigate({
                to: '/manage/business-partners',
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
                restoreFormDraft(form, createBusinessPartnerFormDefaultValues);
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
