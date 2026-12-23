import type { ReactElement } from 'react';
import { useState } from 'react';
import { JobOperationReportForm } from '@/components/shared/composites/JobOperationReportForm';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { OperationType } from '@/lib/types/operation.type';
import type { JobOperationReportRow } from '@/lib/types/production-job.type';
import { ProductionJobStatus } from '@/lib/types/production-job.type';

type JobOperationReportDialogProps = {
  row: JobOperationReportRow;
  productionJobId: string;
  disabledReason: string | null;
  trigger: ReactElement;
};

export function JobOperationReportDialog({
  row,
  productionJobId,
  disabledReason,
  trigger,
}: JobOperationReportDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent className="sm:max-w-xl">
        <JobOperationReportForm
          row={row}
          productionJobId={productionJobId}
          disabledReason={disabledReason}
          onClose={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

export function resolveJobOperationReportDisabledReason(
  jobStatus: ProductionJobStatus,
  operationType: OperationType,
  isAssemblyBlocked?: boolean,
  isManuallyClosed?: boolean,
): string | null {
  if (jobStatus === ProductionJobStatus.PENDING) {
    return 'Job chưa bắt đầu sản xuất — bấm "Xác nhận" ở trang Quản lý sản xuất trước.';
  }
  if (jobStatus === ProductionJobStatus.SUSPENDED) {
    return 'Job đang treo vì NCR công đoạn — quyết định NCR trước khi báo cáo tiếp.';
  }
  if (jobStatus !== ProductionJobStatus.IN_PROGRESS) {
    return 'Job đã hoàn thành mọi công đoạn — không thể báo cáo thêm.';
  }
  if (isManuallyClosed) {
    return 'Công đoạn đã đóng tay — mở lại công đoạn để nhập báo cáo.';
  }
  if (operationType === OperationType.OUTSOURCE) {
    return 'Công đoạn gia công ngoài tự cập nhật khi nhận hàng (OS-IN), không nhập tay.';
  }
  if (isAssemblyBlocked) {
    return 'Chưa thể báo cáo Lắp ráp vì vẫn còn chi tiết khác trong Job chưa hoàn thành.';
  }
  return null;
}
