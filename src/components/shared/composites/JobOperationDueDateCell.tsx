import { format, parseISO } from 'date-fns';
import { useState } from 'react';

import { DatePicker } from '@/components/shared/composites/DatePicker';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useUpdateJobOperationDueDate } from '@/features/production-jobs/api';
import { vnZone } from '@/lib/time';
import { ProductionJobStatus } from '@/lib/types/production-job.type';

type JobOperationDueDateCellProps = {
  productionJobId: string;
  jobOperationId: string;
  dueDate: string | null;
  disabledReason: string | null;
};

export function formatJobOperationDueDate(dueDate: string | null): string {
  return dueDate === null
    ? '—'
    : format(parseISO(dueDate, { in: vnZone }), 'dd/MM/yyyy');
}

export function JobOperationDueDateCell({
  productionJobId,
  jobOperationId,
  dueDate,
  disabledReason,
}: JobOperationDueDateCellProps) {
  const [value, setValue] = useState(dueDate ?? '');
  const { mutate: save } = useUpdateJobOperationDueDate();

  if (disabledReason !== null) {
    return (
      <Tooltip>
        <TooltipTrigger
          render={
            <span className="inline-block text-muted-foreground">
              {formatJobOperationDueDate(dueDate)}
            </span>
          }
        />
        <TooltipContent>{disabledReason}</TooltipContent>
      </Tooltip>
    );
  }

  return (
    <DatePicker
      value={value}
      onChange={(nextValue) => {
        setValue(nextValue);
        if (nextValue.length === 0) return;

        save(
          { productionJobId, jobOperationId, dueDate: nextValue },
          { onError: () => setValue(dueDate ?? '') },
        );
      }}
    />
  );
}

export function resolveJobOperationDueDateDisabledReason(
  jobStatus: ProductionJobStatus,
): string | null {
  if (jobStatus === ProductionJobStatus.PENDING) {
    return 'Job chưa bắt đầu sản xuất — bấm "Xác nhận" ở trang Quản lý sản xuất trước.';
  }
  if (jobStatus === ProductionJobStatus.SUSPENDED) {
    return 'Job đang treo vì NCR công đoạn — chưa đặt được hạn.';
  }
  if (jobStatus !== ProductionJobStatus.IN_PROGRESS) {
    return 'Job đã hoàn thành mọi công đoạn — không đặt được hạn.';
  }
  return null;
}
