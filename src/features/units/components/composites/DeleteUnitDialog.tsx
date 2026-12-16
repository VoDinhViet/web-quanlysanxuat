import { TrashBinTrash } from '@solar-icons/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import type { ReactElement } from 'react';
import { useState } from 'react';
import { toast } from 'sonner';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { deleteUnit } from '@/features/units/api/server-functions/delete-unit.api';
import type { UnitRef } from '@/lib/types/unit.type';

type DeleteUnitDialogProps = {
  unit: UnitRef;
  trigger: ReactElement;
};

export function DeleteUnitDialog({ unit, trigger }: DeleteUnitDialogProps) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const deleteUnitFn = useServerFn(deleteUnit);

  const mutation = useMutation({
    mutationFn: () => deleteUnitFn({ data: { unitId: unit.id } }),
    onSuccess: async () => {
      setOpen(false);
      await queryClient.invalidateQueries({ queryKey: ['units'] });
    },
    onError: (error) => {
      setOpen(false);
      toast.error(error.message);
    },
  });

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={trigger} />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia>
            <TrashBinTrash />
          </AlertDialogMedia>
          <AlertDialogTitle>Xóa đơn vị tính này?</AlertDialogTitle>
          <AlertDialogDescription>
            {`"${unit.name}" (${unit.code}) sẽ bị xóa khỏi danh mục đơn vị tính. Đơn vị tính đang được vật tư/sản phẩm sử dụng sẽ không xóa được.`}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={mutation.isPending}>
            Hủy
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            {mutation.isPending ? 'Đang xử lý...' : 'Xác nhận'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
