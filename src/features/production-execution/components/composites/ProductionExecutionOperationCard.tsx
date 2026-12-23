import { Radio } from '@base-ui/react/radio';
import { Layers } from '@solar-icons/react';
import { sumBy } from 'lodash-es';
import type { ReactNode } from 'react';
import type { ProductionExecutionOperation } from '@/lib/types/production-job.type';
import { cn } from '@/lib/utils';

type OperationCardShellProps = {
  value: string;
  isChecked: boolean;
  leading?: ReactNode;
  title: string;
  remainingJobCount: number;
  overdueJobCount: number;
  notDoneJobCount: number;
  waitingPartCount: number;
};

function OperationCardShell({
  value,
  isChecked,
  leading,
  title,
  remainingJobCount,
  overdueJobCount,
  notDoneJobCount,
  waitingPartCount,
}: OperationCardShellProps) {
  return (
    <Radio.Root
      value={value}
      title={`${title}: ${remainingJobCount} job, ${notDoneJobCount} đang thực hiện, ${waitingPartCount} chi tiết chờ làm, ${overdueJobCount} quá hạn`}
      className={cn(
        'flex h-8 cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-3 text-xs transition-colors outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50',
        isChecked &&
          'border-primary bg-primary text-primary-foreground hover:bg-primary/90',
      )}
    >
      {leading}
      <span className="font-medium">{title}</span>
      <span
        className={cn(
          'text-muted-foreground tabular-nums',
          isChecked && 'text-primary-foreground/80',
        )}
      >
        {remainingJobCount}
      </span>
      {waitingPartCount > 0 && (
        <span
          className={cn(
            'font-medium text-primary tabular-nums',
            isChecked && 'text-primary-foreground',
          )}
        >
          {waitingPartCount} chờ làm
        </span>
      )}
      {overdueJobCount > 0 && (
        <span
          className={cn(
            'rounded-full bg-destructive/10 px-1.5 font-medium text-destructive tabular-nums',
            isChecked && 'bg-card',
          )}
        >
          {overdueJobCount} quá hạn
        </span>
      )}
    </Radio.Root>
  );
}

type OperationCardProps = {
  operation: ProductionExecutionOperation;
  isChecked: boolean;
};

export function OperationCard({ operation, isChecked }: OperationCardProps) {
  return (
    <OperationCardShell
      value={operation.operationId}
      isChecked={isChecked}
      title={operation.name}
      remainingJobCount={operation.remainingJobCount}
      notDoneJobCount={operation.notDoneJobCount}
      overdueJobCount={operation.overdueJobCount}
      waitingPartCount={operation.waitingPartCount}
    />
  );
}

type AllOperationsCardProps = {
  value: string;
  operations: ProductionExecutionOperation[];
  isChecked: boolean;
};

export function AllOperationsCard({
  value,
  operations,
  isChecked,
}: AllOperationsCardProps) {
  return (
    <OperationCardShell
      value={value}
      isChecked={isChecked}
      leading={<Layers className="size-3.5" />}
      title="Tất cả công đoạn"
      remainingJobCount={sumBy(operations, 'remainingJobCount')}
      notDoneJobCount={sumBy(operations, 'notDoneJobCount')}
      overdueJobCount={sumBy(operations, 'overdueJobCount')}
      waitingPartCount={sumBy(operations, 'waitingPartCount')}
    />
  );
}
