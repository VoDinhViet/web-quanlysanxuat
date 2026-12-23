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
        queryClient.invalidateQueries({ queryKey: ['production-jobs'] }),
        queryClient.invalidateQueries({ queryKey: ['outsourcing-orders'] }),
        queryClient.invalidateQueries({ queryKey: ['outsourcing-receipts'] }),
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
          result: value.result as IqcResult,
        })
        .catch(() => undefined),
  });

  return { form, mutation };
}

export type IqcDetailFormApi = ReturnType<typeof useIqcDetailForm>['form'];
