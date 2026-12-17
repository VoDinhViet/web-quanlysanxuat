import { LockKeyholeOpen } from 'lucide-react';
import type { ReactElement } from 'react';
import { useState } from 'react';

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
import { useReopenJobOperation } from '@/features/production-jobs/api';
import type { ProductionJobOperation } from '@/lib/types/production-job.type';

type ReopenJobOperationDialogProps = {
  operation: ProductionJobOperation;
  trigger: ReactElement;
};

// Needs production-execution:close. The backend refuses when a later operation has reported since
// the close, and the error shows as a toast from the hook.
export function ReopenJobOperationDialog({
  operation,
  trigger,
}: ReopenJobOperationDialogProps) {
  const [open, setOpen] = useState(false);
  const { mutate: reopenOperation, isPending } = useReopenJobOperation();

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={trigger} />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia>
            <LockKeyholeOpen />
          </AlertDialogMedia>
          <AlertDialogTitle>Mở lại công đoạn này?</AlertDialogTitle>
          <AlertDialogDescription>
            {`Công đoạn ${operation.name} quay lại trạng thái đang làm để nhập báo cáo tiếp. Công đoạn chỉ hoàn thành lại khi đủ SL đạt hoặc đóng tay lần nữa.`}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Hủy</AlertDialogCancel>
          <AlertDialogAction
            disabled={isPending}
            onClick={() =>
              reopenOperation(
                { jobOperationId: operation.id },
                { onSettled: () => setOpen(false) },
              )
            }
          >
            {isPending ? 'Đang xử lý...' : 'Mở lại'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
