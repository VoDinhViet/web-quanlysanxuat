import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';

import { confirmProductBom } from '@/features/products/api/server-functions/confirm-product-bom.api';
import { createBomLine } from '@/features/products/api/server-functions/create-bom-line.api';
import { deleteBomLine } from '@/features/products/api/server-functions/delete-bom-line.api';
import { updateBomLine } from '@/features/products/api/server-functions/update-bom-line.api';
import type { CreateBomLineSchema } from '@/features/products/schemas/create-bom-line.schema';
import type { UpdateBomLineSchema } from '@/features/products/schemas/update-bom-line.schema';

export interface UseProductBomResult {
  // `onSuccess` closes the caller's own UI; invalidation and the toast always run first.
  createLines: (values: CreateBomLineSchema[], onSuccess?: () => void) => void;
  updateLine: (value: UpdateBomLineSchema, onSuccess?: () => void) => void;
  deleteLine: (bomLineId: string, onSuccess?: () => void) => void;
  confirmBom: () => void;
  isSaving: boolean;
  isConfirming: boolean;
}

/** Writes a product's BOM lines; every write invalidates `["items"]`. */
export function useProductBom(productId: string): UseProductBomResult {
  const queryClient = useQueryClient();
  const createFn = useServerFn(createBomLine);
  const updateFn = useServerFn(updateBomLine);
  const deleteFn = useServerFn(deleteBomLine);
  const confirmFn = useServerFn(confirmProductBom);
  const invalidateItems = () =>
    queryClient.invalidateQueries({ queryKey: ['items'] });

  // The backend adds one line per call: one mutation keeps a single toast for the batch, and
  // `onSettled` refreshes the lines already added when a later one fails.
  const createMutation = useMutation({
    mutationFn: (values: CreateBomLineSchema[]) =>
      Promise.all(
        values.map((value) => createFn({ data: { ...value, productId } })),
      ),
    onSuccess: (_, values) =>
      toast.success(
        values.length > 1
          ? `Đã thêm ${values.length} dòng vào BOM`
          : 'Đã thêm vào BOM',
      ),
    onError: (error) => toast.error(error.message),
    onSettled: invalidateItems,
  });

  const updateMutation = useMutation({
    mutationFn: (value: UpdateBomLineSchema) =>
      updateFn({ data: { ...value, productId } }),
    onSuccess: async () => {
      await invalidateItems();
      toast.success('Đã cập nhật dòng BOM');
    },
    onError: (error) => toast.error(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (bomLineId: string) =>
      deleteFn({ data: { productId, bomLineId } }),
    onSuccess: async () => {
      await invalidateItems();
      toast.success('Đã xoá dòng khỏi BOM');
    },
    onError: (error) => toast.error(error.message),
  });

  const confirmMutation = useMutation({
    mutationFn: () => confirmFn({ data: { productId } }),
    onSuccess: async () => {
      await invalidateItems();
      toast.success('Đã xác nhận BOM');
    },
    onError: (error) => toast.error(error.message),
  });

  return {
    createLines: (values, onSuccess) =>
      createMutation.mutate(values, { onSuccess }),
    updateLine: (value, onSuccess) =>
      updateMutation.mutate(value, { onSuccess }),
    deleteLine: (bomLineId, onSuccess) =>
      deleteMutation.mutate(bomLineId, { onSuccess }),
    confirmBom: () => confirmMutation.mutate(),
    isSaving: createMutation.isPending || updateMutation.isPending,
    isConfirming: confirmMutation.isPending,
  };
}
