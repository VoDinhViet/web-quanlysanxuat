import { useQuery } from '@tanstack/react-query';
import {
  differenceInCalendarDays,
  format,
  parseISO,
  startOfDay,
} from 'date-fns';
import { Info } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';
import { useMemo, useState } from 'react';
import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useUpdateProductionJobPlan } from '@/features/production-jobs/api';
import { productionJobPlanGroupOperationsQueryOptions } from '@/features/production-jobs/api/options';
import { OperationScheduleTable } from '@/features/production-jobs/components/composites/OperationScheduleTable';
import type { OperationScheduleRow } from '@/features/production-jobs/hooks/use-operation-schedule';
import { useOperationSchedule } from '@/features/production-jobs/hooks/use-operation-schedule';
import { laterDate } from '@/features/production-jobs/utils/plan-schedule';
import { decimalFormatter } from '@/lib/currency';
import { vnZone } from '@/lib/time';
import type { ProductionJobDetail } from '@/lib/types/production-job.type';

type PlanProductionJobDialogProps = {
  job: ProductionJobDetail;
  trigger: ReactElement;
};

export function PlanProductionJobDialog({
  job,
  trigger,
}: PlanProductionJobDialogProps) {
  const [open, setOpen] = useState(false);

  const planQuery = useQuery({
    ...productionJobPlanGroupOperationsQueryOptions(job.id),
    enabled: open,
  });

  const { mutate: savePlan, isPending: isSaving } =
    useUpdateProductionJobPlan();

  const startDateStr = useMemo(() => {
    const today = format(new Date(), 'yyyy-MM-dd', { in: vnZone });
    const raw = job.order.orderDate || job.startedAt;
    if (!raw) return today;

    const orderStart = format(parseISO(raw, { in: vnZone }), 'yyyy-MM-dd');
    return laterDate(orderStart, today);
  }, [job.order.orderDate, job.startedAt]);

  const {
    schedule,
    setLeadtime,
    setDueDate,
    reorder,
    applySuggestedSequence,
    discardChanges,
  } = useOperationSchedule({
    planOperations: planQuery.data,
    startDateStr,
  });

  const handleSave = () => {
    if (!schedule.length) return;
    savePlan(
      {
        productionJobId: job.id,
        operations: schedule.map((r) => ({
          operationIds: r.operationIds,
          dueDate: r.dueDate,
        })),
      },
      {
        onSuccess: () => setOpen(false),
      },
    );
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        discardChanges();
      }}
    >
      <DialogTrigger render={trigger} />
      <DialogContent className="max-h-[92vh] w-[calc(100%-1rem)] overflow-y-auto p-4 sm:max-w-3xl sm:p-6 lg:max-w-4xl">
        <DialogHeader className="gap-1 pb-1">
          <DialogTitle className="text-base font-medium text-foreground">
            Lập kế hoạch sản xuất
          </DialogTitle>
          <p className="text-xs text-muted-foreground">
            {job.code} · {job.item.name} (SL:{' '}
            {decimalFormatter.format(job.quantity)}) · PO{' '}
            {job.order.buyerPoNo ?? job.order.code}
          </p>
        </DialogHeader>

        <div className="space-y-3.5">
          <PlanJobProgressHeader
            job={job}
            startDateStr={startDateStr}
            schedule={schedule}
          />

          <div className="flex flex-col gap-1 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span className="font-medium text-foreground">
              Tiến độ từng công đoạn ({schedule.length})
            </span>
            <span className="flex items-center gap-1.5 text-xs">
              <Info className="size-3.5 shrink-0" />
              Kéo thả hàng để đổi thứ tự · Leadtime tự tính bỏ qua Chủ nhật
            </span>
          </div>

          {planQuery.isPending ? (
            <TableQueryLoading rows={5} />
          ) : planQuery.isError ? (
            <TableQueryError
              error={planQuery.error.message}
              onRetry={() => void planQuery.refetch()}
            />
          ) : schedule.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">
              Không có công đoạn nào trong Job này.
            </div>
          ) : (
            <OperationScheduleTable
              schedule={schedule}
              onLeadtimeChange={setLeadtime}
              onDueDateChange={setDueDate}
              onReorder={reorder}
              onApplySuggestedSequence={applySuggestedSequence}
            />
          )}
        </div>

        <DialogFooter className="mt-3 flex flex-col-reverse gap-2 border-t border-border pt-3 sm:flex-row sm:items-center sm:justify-end">
          <Button
            type="button"
            variant="outline"
            className="w-full sm:w-auto"
            onClick={() => setOpen(false)}
            disabled={isSaving}
          >
            Hủy
          </Button>
          <Button
            type="button"
            className="w-full sm:w-auto"
            onClick={handleSave}
            disabled={isSaving || schedule.length === 0}
          >
            {isSaving ? 'Đang lưu...' : 'Lưu kế hoạch'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PlanJobProgressHeader({
  job,
  startDateStr,
  schedule,
}: {
  job: ProductionJobDetail;
  startDateStr: string;
  schedule: OperationScheduleRow[];
}) {
  const orderDueDate = job.order.dueDate
    ? startOfDay(parseISO(job.order.dueDate, { in: vnZone }))
    : null;
  const finalPlannedDueDate =
    schedule.length > 0
      ? startOfDay(
          parseISO(schedule[schedule.length - 1].dueDate, { in: vnZone }),
        )
      : null;

  const isLate =
    orderDueDate && finalPlannedDueDate && finalPlannedDueDate > orderDueDate;
  const daysDiff = isLate
    ? differenceInCalendarDays(finalPlannedDueDate, orderDueDate)
    : 0;

  const totalLeadtime = schedule.reduce((sum, r) => sum + r.leadtime, 0);

  return (
    <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <PlanFact
        label="Bắt đầu"
        value={format(parseISO(startDateStr, { in: vnZone }), 'dd/MM/yyyy')}
      />
      <PlanFact
        label="Dự kiến xong"
        value={
          finalPlannedDueDate ? format(finalPlannedDueDate, 'dd/MM/yyyy') : '—'
        }
      >
        <p className="text-xs text-muted-foreground">
          {totalLeadtime} ngày làm việc
        </p>
      </PlanFact>
      <PlanFact
        label="Hạn giao"
        value={orderDueDate ? format(orderDueDate, 'dd/MM/yyyy') : '—'}
      >
        {isLate ? (
          <p className="text-xs font-medium text-destructive">
            Trễ {daysDiff} ngày
          </p>
        ) : (
          <p className="text-xs font-medium text-success">Kịp hạn giao</p>
        )}
      </PlanFact>
    </dl>
  );
}

type PlanFactProps = {
  label: string;
  value: string;
  children?: ReactNode;
};

function PlanFact({ label, value, children }: PlanFactProps) {
  return (
    <div className="rounded-lg bg-muted/40 px-4 py-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-lg font-semibold text-foreground tabular-nums">
        {value}
        {children}
      </dd>
    </div>
  );
}
