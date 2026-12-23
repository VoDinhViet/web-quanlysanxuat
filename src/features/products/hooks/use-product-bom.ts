import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';

import { createBomLine } from '@/features/products/api/server-functions/create-bom-line.api';
import { deleteBomLine } from '@/features/products/api/server-functions/delete-bom-line.api';
import { updateBomLine } from '@/features/products/api/server-functions/update-bom-line.api';
import type { CreateBomLineSchema } from '@/features/products/schemas/create-bom-line.schema';
import type { UpdateBomLineSchema } from '@/features/products/schemas/update-bom-line.schema';

export interface UseProductBomResult {
  createLines: (values: CreateBomLineSchema[], onSuccess?: () => void) => void;
  updateLine: (value: UpdateBomLineSchema) => void;
  deleteLine: (bomLineId: string, onSuccess?: () => void) => void;
  isSaving: boolean;
  savingLineId: string | null;
}

export function useProductBom(productId: string): UseProductBomResult {
  const queryClient = useQueryClient();
  const createFn = useServerFn(createBomLine);
  const updateFn = useServerFn(updateBomLine);
  const deleteFn = useServerFn(deleteBomLine);
  const invalidateItems = () =>
    queryClient.invalidateQueries({ queryKey: ['items'] });

  const createMutation = useMutation({
    mutationFn: async (values: CreateBomLineSchema[]) => {
      const outcomes = await Promise.allSettled(
        values.map((value) => createFn({ data: { ...value, productId } })),
      );
      const failure = outcomes.find((outcome) => outcome.status === 'rejected');
      if (failure) throw failure.reason;
    },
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
    onSuccess: invalidateItems,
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

  return {
    createLines: (values, onSuccess) =>
      createMutation.mutate(values, { onSuccess }),
    updateLine: (value) => updateMutation.mutate(value),
    deleteLine: (bomLineId, onSuccess) =>
      deleteMutation.mutate(bomLineId, { onSuccess }),
    isSaving: createMutation.isPending,
    savingLineId: updateMutation.isPending
      ? updateMutation.variables.bomLineId
      : null,
  };
}
