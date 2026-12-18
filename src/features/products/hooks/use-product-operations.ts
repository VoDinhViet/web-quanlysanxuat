import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';

import { createProductOperation } from '@/features/products/api/server-functions/create-product-operation.api';
import { deleteProductOperation } from '@/features/products/api/server-functions/delete-product-operation.api';
import { updateProductOperation } from '@/features/products/api/server-functions/update-product-operation.api';
import type { ProductOperation } from '@/lib/types/operation.type';

type MoveDirection = 'up' | 'down';

type SortOrderChange = {
  productOperationId: string;
  sortOrder: number;
};

export interface UseProductOperationsResult {
  // onCreated runs only after the step is saved.
  create: (
    operationId: string,
    note: string | undefined,
    onCreated: () => void,
  ) => void;
  isCreating: boolean;
  move: (index: number, direction: MoveDirection) => void;
  remove: (productOperationId: string) => void;
}

/** Writes a product's operations (add, reorder, delete); every write invalidates `["items"]`. */
export function useProductOperations(
  productId: string,
  productOperations: ProductOperation[],
): UseProductOperationsResult {
  const queryClient = useQueryClient();
  const createFn = useServerFn(createProductOperation);
  const updateFn = useServerFn(updateProductOperation);
  const deleteFn = useServerFn(deleteProductOperation);
  const invalidateItems = () =>
    queryClient.invalidateQueries({ queryKey: ['items'] });

  const createMutation = useMutation({
    mutationFn: (input: {
      operationId: string;
      sortOrder: number;
      note?: string;
    }) => createFn({ data: { ...input, productId } }),
    onSuccess: async () => {
      await invalidateItems();
      toast.success('Đã thêm công đoạn');
    },
    onError: (error) => toast.error(error.message),
  });

  const moveMutation = useMutation({
    mutationFn: (changes: SortOrderChange[]) =>
      Promise.all(
        changes.map((change) => updateFn({ data: { ...change, productId } })),
      ),
    onError: (error) => toast.error(error.message),
    onSettled: invalidateItems,
  });

  const deleteMutation = useMutation({
    mutationFn: (productOperationId: string) =>
      deleteFn({ data: { productId, productOperationId } }),
    onSuccess: async () => {
      await invalidateItems();
      toast.success('Đã xoá công đoạn');
    },
    onError: (error) => toast.error(error.message),
  });

  function create(
    operationId: string,
    note: string | undefined,
    onCreated: () => void,
  ) {
    const lastSortOrder = productOperations.reduce(
      (max, productOperation) => Math.max(max, productOperation.sortOrder),
      -1,
    );

    createMutation.mutate(
      { operationId, sortOrder: lastSortOrder + 1, note },
      { onSuccess: onCreated },
    );
  }

  // Renumbers the whole list after the swap, since converted data can share one sort order and a
  // plain swap of equal values would change nothing. Only steps whose order changed are sent.
  function move(index: number, direction: MoveDirection) {
    const neighbourIndex = direction === 'up' ? index - 1 : index + 1;
    if (neighbourIndex < 0 || neighbourIndex >= productOperations.length) {
      return;
    }

    const reordered = [...productOperations];
    [reordered[index], reordered[neighbourIndex]] = [
      reordered[neighbourIndex],
      reordered[index],
    ];
    const changes = reordered.flatMap((productOperation, sortOrder) =>
      productOperation.sortOrder === sortOrder
        ? []
        : [{ productOperationId: productOperation.id, sortOrder }],
    );

    moveMutation.mutate(changes);
  }

  return {
    create,
    isCreating: createMutation.isPending,
    move,
    remove: deleteMutation.mutate,
  };
}
