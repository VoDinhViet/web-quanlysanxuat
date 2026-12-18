import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';

import { createNcr } from '@/features/ncrs/api/server-functions/create-ncr.api';
import { NcrType } from '@/lib/types/ncr.type';

type CreateOperationNcrInput = {
  productionJobOperationId: string;
  itemId: string;
  ngQty?: number;
  defectDescription: string;
};

// Public hook: the "Tạo NCR" dialog on a Job operation lives in shared UI. Raising an NCR can
// suspend the Job, so the Job views refresh with the NCR list.
export function useCreateNcr() {
  const queryClient = useQueryClient();
  const createNcrFn = useServerFn(createNcr);

  return useMutation({
    mutationFn: (input: CreateOperationNcrInput) =>
      // The wire schema expects the unused ids as empty strings.
      createNcrFn({
        data: {
          type: NcrType.INTERNAL,
          partnerId: '',
          orderId: '',
          departmentId: '',
          ...input,
        },
      }),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['ncrs'] }),
        queryClient.invalidateQueries({ queryKey: ['production-jobs'] }),
        queryClient.invalidateQueries({ queryKey: ['production-execution'] }),
      ]),
    onError: (error) => toast.error(error.message),
  });
}
