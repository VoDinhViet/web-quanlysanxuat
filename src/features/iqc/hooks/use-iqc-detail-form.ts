import { revalidateLogic } from '@tanstack/react-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';
import type { z } from 'zod';
import { confirmIqc } from '@/features/iqc/api/server-functions/confirm-iqc.api';
import type { ConfirmIqcFormValue } from '@/features/iqc/schemas/confirm-iqc.schema';
import {
  confirmIqcSchema,
  getIqcDefaultValues,
} from '@/features/iqc/schemas/confirm-iqc.schema';
import { useAppForm } from '@/hooks/use-app-form';
import type { IqcDetail, IqcResult } from '@/lib/types/iqc.type';

// Owns the single form + mutation backing the whole detail page's one "Lưu" button —
// IqcDetailForm wraps every section card in this same <form>, so mutation/error state lives
// here instead of being split across per-card useMutation calls the way the old separate
// confirm/resolve forms were.
export function useIqcDetailForm(iqc: IqcDetail) {
  const queryClient = useQueryClient();
  const confirmIqcFn = useServerFn(confirmIqc);

  const mutation = useMutation({
    mutationFn: (value: z.input<typeof confirmIqcSchema>) =>
      confirmIqcFn({ data: value }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['iqc'] }),
        queryClient.invalidateQueries({ queryKey: ['inventory-receipts'] }),
        queryClient.invalidateQueries({ queryKey: ['inventory-products'] }),
        queryClient.invalidateQueries({ queryKey: ['supplier-returns'] }),
        queryClient.invalidateQueries({ queryKey: ['reports'] }),
        // The last QC line of an outsourced operation moves its Job to WAITING_DELIVERY.
        queryClient.invalidateQueries({ queryKey: ['production-jobs'] }),
      ]);
      toast.success('Đã lưu kết quả QC');
    },
    onError: (error) => toast.error(error.message),
  });

  const form = useAppForm({
    defaultValues: getIqcDefaultValues(iqc),
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: confirmIqcSchema,
    },
    onSubmit: ({ value }: { value: ConfirmIqcFormValue }) =>
      mutation
        .mutateAsync({
          ...value,
          // `validators.onDynamic` (confirmIqcSchema) has already guaranteed a non-blank `result`
          // by the time this runs — TS just can't narrow it from the form's own (deliberately
          // looser, blank-until-picked) value type.
          result: value.result as IqcResult,
        })
        .catch(() => undefined),
  });

  return { form, mutation };
}

// The concrete AppField-extended form type this hook's one real useAppForm call produces —
// every section-card component below imports this instead of accepting `form: AnyFormApi`, so
// `form.AppField`/`form.Field`/`form.Subscribe` stay fully typed without going through
// withForm's props-templating (which would need an unsafe placeholder default for the `iqc`
// prop those cards also take — see IqcGeneralInfoCard.tsx and friends).
export type IqcDetailFormApi = ReturnType<typeof useIqcDetailForm>['form'];
