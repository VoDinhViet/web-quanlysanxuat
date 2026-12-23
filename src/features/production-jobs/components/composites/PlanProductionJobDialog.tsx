import { useQuery } from '@tanstack/react-query';
import {
  differenceInCalendarDays,
  format,
  parseISO,
  startOfDay,
} from 'date-fns';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import type { ReactElement } from 'react';
import { useMemo, useState } from 'react';
import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import { Badge } from '@/components/ui/badge';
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
    const raw = job.order.orderDate || job.startedAt;
    return raw
      ? format(parseISO(raw, { in: vnZone }), 'yyyy-MM-dd')
      : format(new Date(), 'yyyy-MM-dd', { in: vnZone });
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
            {decimalFormatter.format(job.quantity)})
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

  let plannedEndLabel = '—';
  if (finalPlannedDueDate) {
    plannedEndLabel = `${format(finalPlannedDueDate, 'dd/MM/yyyy')} (${totalLeadtime} ngày làm việc)`;
  }

  return (
    <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg border border-border/60 px-3 py-2.5 text-sm">
      <PlanFact
        label="Bắt đầu"
        value={format(parseISO(startDateStr, { in: vnZone }), 'dd/MM/yyyy')}
      />
      <PlanFact label="Dự kiến xong" value={plannedEndLabel} />
      <PlanFact
        label="Hạn giao"
        value={orderDueDate ? format(orderDueDate, 'dd/MM/yyyy') : '—'}
      />
      <PlanFact label="PO" value={job.order.buyerPoNo ?? job.order.code} />
      {isLate ? (
        <Badge variant="destructive" className="ml-auto">
          <AlertTriangle className="size-3" />
          Trễ {daysDiff} ngày
        </Badge>
      ) : (
        <Badge variant="success" className="ml-auto">
          <CheckCircle2 className="size-3" />
          Kịp hạn giao
        </Badge>
      )}
    </dl>
  );
}

function PlanFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-1.5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium text-foreground tabular-nums">{value}</dd>
    </div>
  );
}
