import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';

import { postSupplierReturn } from '@/features/supplier-returns/api/server-functions/post-supplier-return.api';
import type { PostSupplierReturnSchema } from '@/features/supplier-returns/schemas/post-supplier-return.schema';

type UsePostSupplierReturnParams = {
  supplierReturnId: string;
  onSuccess: () => void;
};

export function usePostSupplierReturn({
  supplierReturnId,
  onSuccess,
}: UsePostSupplierReturnParams) {
  const queryClient = useQueryClient();
  const postSupplierReturnFn = useServerFn(postSupplierReturn);

  return useMutation({
    mutationFn: (value: PostSupplierReturnSchema) =>
      postSupplierReturnFn({ data: { supplierReturnId, ...value } }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['supplier-returns'] }),
        queryClient.invalidateQueries({ queryKey: ['iqc'] }),
        queryClient.invalidateQueries({ queryKey: ['inventory-receipts'] }),
        queryClient.invalidateQueries({ queryKey: ['inventory-products'] }),
        queryClient.invalidateQueries({ queryKey: ['purchase-orders'] }),
        queryClient.invalidateQueries({ queryKey: ['purchase-ledger'] }),
        queryClient.invalidateQueries({ queryKey: ['payment-requests'] }),
        queryClient.invalidateQueries({ queryKey: ['outsourcing-orders'] }),
        queryClient.invalidateQueries({ queryKey: ['outsourcing-receipts'] }),
        queryClient.invalidateQueries({ queryKey: ['production-jobs'] }),
        queryClient.invalidateQueries({ queryKey: ['reports'] }),
      ]);
      onSuccess();
    },
  });
}
