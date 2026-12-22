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

// Bấm "Nhập báo cáo" ở một dòng → mở dialog nhập ngay cho đúng công đoạn của dòng đó. Dialog
// unmounts nội dung khi đóng, nên form (và state mutation của nó) luôn khởi tạo mới mỗi lần mở,
// cùng idiom OutboundOrderRejectDialog.tsx.
//
// Dùng chung bởi 2 màn (production-execution's "DANH SÁCH COMPONENT" và production-jobs' "Công đoạn
// sản xuất") — cả hai render đúng 1 entity (`ProductionJobOperation`), 1 mutation, không có prop
// biến thể nào giữa 2 nơi gọi. Data layer (schema/
// server-function/mutation hook) ở lại `production-jobs` (chủ sở hữu entity); component này gọi
// ngược qua `@/features/production-jobs/api` — đúng
// `qlsx/shared-reads-features-through-the-barrel` (eslint.config.js), cùng khuôn `useLogout`
// (`@/features/auth/api`) mà PageTitleBar.tsx đang dùng.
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

// Gộp 2 tầng lý do khoá đang tách rời trước migration này: job-level (Job chưa `start`/đã xong)
// và row-level (công đoạn OUTSOURCE tự cập nhật qua OS-IN, không nhập tay; công đoạn Lắp ráp FG
// chưa thể báo khi còn chi tiết khác chưa xong) — ưu tiên job-level trước.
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
