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
import { deleteOqc } from '@/features/oqc/api/server-functions/delete-oqc.api';
import type { Oqc } from '@/lib/types/oqc.type';

type DeleteOqcDialogProps = {
  oqc: Pick<Oqc, 'id' | 'code'>;
  trigger: ReactElement;
  onDeleted?: () => void;
};

export function DeleteOqcDialog({
  oqc,
  trigger,
  onDeleted,
}: DeleteOqcDialogProps) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const deleteOqcFn = useServerFn(deleteOqc);

  const mutation = useMutation({
    mutationFn: () => deleteOqcFn({ data: { oqcId: oqc.id } }),
    onSuccess: async () => {
      setOpen(false);
      await queryClient.invalidateQueries({ queryKey: ['oqc'] });
      onDeleted?.();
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
          <AlertDialogTitle>Xoá phiếu OQC</AlertDialogTitle>
          <AlertDialogDescription>
            {`Bạn chắc chắn muốn xoá phiếu "${oqc.code}"? Thao tác này không thể hoàn tác.`}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={mutation.isPending}>
            Đóng
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            {mutation.isPending ? 'Đang xoá…' : 'Xoá phiếu'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
