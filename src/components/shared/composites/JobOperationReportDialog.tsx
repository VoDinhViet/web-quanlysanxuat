import type { ReactElement } from 'react';
import { useState } from 'react';
import { JobOperationReportForm } from '@/components/shared/composites/JobOperationReportForm';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { OperationType } from '@/lib/types/operation.type';
import type {
  JobOperationReportRow,
  ProductionJobOperation,
} from '@/lib/types/production-job.type';
import { ProductionJobStatus } from '@/lib/types/production-job.type';
import { roundDecimal } from '@/lib/utils';

type JobOperationReportDialogProps = {
  row: JobOperationReportRow;
  productionJobId: string;
  disabledReason: string | null;
  trigger: ReactElement;
  disabledTrigger: ReactElement;
};

export function JobOperationReportDialog({
  row,
  productionJobId,
  disabledReason,
  trigger,
  disabledTrigger,
}: JobOperationReportDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {disabledReason === null ? (
        <DialogTrigger render={trigger} />
      ) : (
        disabledTrigger
      )}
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
  operation: ProductionJobOperation,
  isAssemblyBlocked: boolean,
): string | null {
  if (jobStatus === ProductionJobStatus.PENDING) {
    return 'Job chưa bắt đầu sản xuất — bấm "Xác nhận" ở trang Quản lý sản xuất trước.';
  }
  if (jobStatus === ProductionJobStatus.SUSPENDED) {
    return 'Job đang treo vì NCR công đoạn — quyết định NCR trước khi báo cáo tiếp.';
  }
  const canReportWhileWaitingQc =
    operation.inputQuantity !== null &&
    jobStatus === ProductionJobStatus.WAITING_QC;
  if (
    jobStatus !== ProductionJobStatus.IN_PROGRESS &&
    !canReportWhileWaitingQc
  ) {
    return 'Job đã hoàn thành mọi công đoạn — không thể báo cáo thêm.';
  }
  if (operation.manualClosedAt !== null) {
    return 'Công đoạn đã đóng tay — mở lại công đoạn để nhập báo cáo.';
  }
  if (operation.type === OperationType.OUTSOURCE) {
    return 'Công đoạn gia công ngoài tự cập nhật khi nhận hàng (OS-IN), không nhập tay.';
  }
  if (isAssemblyBlocked) {
    return 'Chưa thể báo cáo Lắp ráp vì vẫn còn chi tiết khác trong Job chưa hoàn thành.';
  }
  if (operation.inputQuantity === null) return null;
  if (
    jobStatus === ProductionJobStatus.IN_PROGRESS &&
    operation.operationId !== null &&
    operation.completedDate === null &&
    !operation.isReady
  ) {
    return 'Công đoạn trước chưa hoàn thành.';
  }
  const remainingInput = roundDecimal(
    operation.inputQuantity -
      operation.completedQuantity -
      operation.rejectedQuantity,
  );
  if (remainingInput <= 0) {
    return 'Đã hết SL đầu vào.';
  }
  return null;
}
