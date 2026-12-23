import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { toast } from 'sonner';

import { updatePurchaseRequestNote } from '@/features/purchase-requests/api/server-functions/update-purchase-request-note.api';
import { useHasPermission } from '@/hooks/use-permissions';

type UsePurchaseRequestNoteResult = {
  editable: boolean;
  value: string;
  onChange: (nextValue: string) => void;
  isDirty: boolean;
  isPending: boolean;
  save: () => void;
};

export function usePurchaseRequestNote(
  purchaseRequestId: string,
  note: string | null,
  isArchived: boolean,
): UsePurchaseRequestNoteResult {
  const canUpdate = useHasPermission('purchase-requests:update');
  const editable = canUpdate && !isArchived;
  const queryClient = useQueryClient();
  const updatePurchaseRequestNoteFn = useServerFn(updatePurchaseRequestNote);
  const [value, setValue] = useState(note ?? '');
  const [syncedValue, setSyncedValue] = useState(note ?? '');
  if ((note ?? '') !== syncedValue) {
    setSyncedValue(note ?? '');
    setValue(note ?? '');
  }

  const { mutate, isPending } = useMutation({
    mutationFn: (nextNote: string) =>
      updatePurchaseRequestNoteFn({
        data: { purchaseRequestId, note: nextNote || null },
      }),
    onSuccess: async (_, nextNote) => {
      toast.success('Đã lưu PO / Lý do');
      if (!nextNote) setValue(note ?? '');
      await queryClient.invalidateQueries({ queryKey: ['purchase-requests'] });
    },
    onError: (error) => toast.error(error.message),
  });

  return {
    editable,
    value,
    onChange: setValue,
    isDirty: value !== (note ?? ''),
    isPending,
    save: () => mutate(value),
  };
}

export type { UsePurchaseRequestNoteResult };
