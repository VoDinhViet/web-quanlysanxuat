import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Trash2 } from 'lucide-react';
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
import { deleteBusinessPartner } from '@/features/business-partners/api/server-functions/delete-business-partner.api';
import type { BusinessPartner } from '@/lib/types/business-partner.type';

type DeleteBusinessPartnerDialogProps = {
  partner: BusinessPartner;
  trigger: ReactElement;
};

export function DeleteBusinessPartnerDialog({
  partner,
  trigger,
}: DeleteBusinessPartnerDialogProps) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const deleteBusinessPartnerFn = useServerFn(deleteBusinessPartner);

  const mutation = useMutation({
    mutationFn: () =>
      deleteBusinessPartnerFn({ data: { partnerId: partner.id } }),
    onSuccess: async () => {
      setOpen(false);
      await queryClient.invalidateQueries({ queryKey: ['business-partners'] });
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
            <Trash2 />
          </AlertDialogMedia>
          <AlertDialogTitle>Xóa khách hàng này?</AlertDialogTitle>
          <AlertDialogDescription>
            {`"${partner.name}" (${partner.code}) sẽ bị xóa khỏi danh sách khách hàng.`}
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
