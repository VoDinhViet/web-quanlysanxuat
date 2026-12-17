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

// Keeps the typed value in local state, resynced during render when the server `note` changes, and
// saves only on the "Lưu" button (no autosave on blur, so the user sees when the note is written).
// Editable in every status (BE `PATCH .../note` does not check status) except an archived request
// (`E360`), so it needs the permission and a request that is not archived.
// The input and the button sit in different parts of the header, so the state lives in this hook
// and the header calls it once.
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
      // Xoá trắng thì `note` về null và ô quay lại số PO của đơn, giá trị truyền vào không đổi nên
      // nhánh resync ở trên không chạy.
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
