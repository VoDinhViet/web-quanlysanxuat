import { ClipboardCheck, SendSquare } from '@solar-icons/react';
import { Link, useParams } from '@tanstack/react-router';
import { format, parseISO } from 'date-fns';
import { LockKeyhole, Package } from 'lucide-react';
import type { MouseEvent } from 'react';
import { Fragment, useMemo, useState } from 'react';
import { JobOperationActionsMenu } from '@/components/shared/composites/JobOperationActionsMenu';
import {
  formatJobOperationDueDate,
  JobOperationDueDateCell,
  resolveJobOperationDueDateDisabledReason,
} from '@/components/shared/composites/JobOperationDueDateCell';
import {
  JobOperationManualCloseAction,
  JobOperationManualCloseNote,
  JobOperationRejectedOverBadge,
} from '@/components/shared/composites/JobOperationManualCloseControls';
import { JobOperationPlannedQuantity } from '@/components/shared/composites/JobOperationPlannedQuantity';
import {
  JobOperationReportDialog,
  resolveJobOperationReportDisabledReason,
} from '@/components/shared/composites/JobOperationReportDialog';
import { JobOperationReportHistoryDialog } from '@/components/shared/composites/JobOperationReportHistoryDialog';
import { ZoomableImage } from '@/components/shared/composites/ZoomableImage';
import { DisabledAction } from '@/components/shared/primitives/DisabledAction';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { RoutePermissionGate } from '@/components/shared/primitives/RoutePermissionGate';
import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
import { Badge } from '@/components/ui/badge';
import { Button, LinkButton } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useHasPermission } from '@/hooks/use-permissions';
import { decimalFormatter } from '@/lib/currency';
import { vnZone } from '@/lib/time';
import type { NcrProductionAction } from '@/lib/types/ncr.type';
import { OperationType, operationTypeLabels } from '@/lib/types/operation.type';
import type { OutsourceableOperation } from '@/lib/types/outsourcing-order.type';
import type {
  ProductionJobBomItem,
  ProductionJobOperation,
  ProductionJobStatus,
} from '@/lib/types/production-job.type';
import {
  cn,
  formatCodeRevision,
  resolveOutsourcingDisabledReason,
} from '@/lib/utils';

const columnCount = 9;
export type OperationProgressStatus =
  | 'NOT_STARTED'
  | 'IN_PROGRESS'
  | 'COMPLETED';

type OperationProgressStatusStyle = {
  label: string;
  badge: string;
  dot: string;
};

export const operationProgressStatusStyles: Record<
  OperationProgressStatus,
  OperationProgressStatusStyle
> = {
  NOT_STARTED: {
    label: 'Chưa bắt đầu',
    badge: 'text-muted-foreground',
    dot: 'bg-muted-foreground/60',
  },
  IN_PROGRESS: {
    label: 'Đang thực hiện',
    badge: 'bg-info/10 text-info',
    dot: 'bg-info',
  },
  COMPLETED: {
    label: 'Hoàn thành',
    badge: 'bg-success/10 text-success',
    dot: 'bg-success',
  },
};

export const operationProgressStatusDescriptions: Record<
  OperationProgressStatus,
  string
> = {
  NOT_STARTED: 'SL hoàn thành = 0',
  IN_PROGRESS: 'SL hoàn thành lớn hơn 0 và chưa đạt mức yêu cầu',
  COMPLETED:
    'SL hoàn thành đạt SL kế hoạch trừ mức NG cho phép, hoặc đã đóng tay',
};

function resolveOperationProgressStatus(
  operation: ProductionJobOperation,
): OperationProgressStatus {
  if (operation.completedDate !== null) return 'COMPLETED';
  if (operation.completedQuantity > 0) return 'IN_PROGRESS';
  return 'NOT_STARTED';
}

function OperationStatusBadge({
  operation,
}: {
  operation: ProductionJobOperation;
}) {
  const { label, badge, dot } =
    operationProgressStatusStyles[resolveOperationProgressStatus(operation)];

  if (operation.manualClosedAt !== null) {
    return (
      <Badge variant="warning" className="whitespace-nowrap">
        <LockKeyhole className="size-3" />
        {label}
      </Badge>
    );
  }

  return (
    <Badge variant="outline" className={cn('whitespace-nowrap', badge)}>
      <span className={cn('size-1.5 rounded-full', dot)} />
      {label}
    </Badge>
  );
}

type ProductionJobOperationsTableProps = {
  groups: ProductionJobBomItem[];
  jobStatus: ProductionJobStatus;
  ncrAction: NcrProductionAction | null;
  canRequestSupplies: boolean;
  outsourceableByOperationId: Map<string, OutsourceableOperation>;
  isOutsourceableLoading: boolean;
};

export function OperationTypeBadge({ type }: { type: OperationType }) {
  const isInhouse = type === OperationType.INHOUSE;

  return (
    <Badge
      variant="outline"
      className={cn(
        'whitespace-nowrap',
        isInhouse
          ? 'bg-info-soft text-info-ink'
          : 'bg-warning-soft text-warning-ink',
      )}
    >
      <span
        className={cn(
          'size-1.5 rounded-full',
          isInhouse
            ? 'bg-blue-500 dark:bg-blue-400'
            : 'bg-amber-500 dark:bg-amber-400',
        )}
      />
      {operationTypeLabels[type]}
    </Badge>
  );
}

function OperationCompletedQuantityCell({
  operation,
}: {
  operation: ProductionJobOperation;
}) {
  return (
    <div className="flex items-center justify-center gap-3 text-center tabular-nums">
      <span className="text-foreground">
        Đạt: {decimalFormatter.format(operation.completedQuantity)}
      </span>
      {operation.rejectedQuantity > 0 && (
        <span className="text-destructive">
          NG: {decimalFormatter.format(operation.rejectedQuantity)}
        </span>
      )}
      <JobOperationRejectedOverBadge operation={operation} />
    </div>
  );
}

function OperationSentQuantityCell({
  operation,
  outsourceableByOperationId,
}: {
  operation: ProductionJobOperation;
  outsourceableByOperationId: Map<string, OutsourceableOperation>;
}) {
  if (operation.type !== OperationType.OUTSOURCE) return null;

  const outsourceable = outsourceableByOperationId.get(operation.id);
  if (!outsourceable) return null;

  return (
    <span className="tabular-nums">
      {decimalFormatter.format(outsourceable.sentQuantity)}/
      {decimalFormatter.format(operation.plannedQuantity)}
    </span>
  );
}

function OperationSendActionCell({
  operation,
  jobStatus,
  outsourceableByOperationId,
  isOutsourceableLoading,
}: {
  operation: ProductionJobOperation;
  jobStatus: ProductionJobStatus;
  outsourceableByOperationId: Map<string, OutsourceableOperation>;
  isOutsourceableLoading: boolean;
}) {
  const { productionJobId } = useParams({
    from: '/(authed)/manage_/production-jobs_/$productionJobId',
  });

  if (operation.type !== OperationType.OUTSOURCE) return null;

  const outsourceable = outsourceableByOperationId.get(operation.id);
  const disabledReason = resolveOutsourcingDisabledReason(
    jobStatus,
    operation,
    outsourceable !== undefined && outsourceable.remainingQuantity <= 0,
    isOutsourceableLoading,
  );

  return (
    <RoutePermissionGate route="/manage/outsourcing-orders/create">
      {disabledReason === null ? (
        <LinkButton
          to="/manage/outsourcing-orders/create"
          search={
            operation.operationId
              ? { productionJobId, operationId: operation.operationId }
              : { productionJobId }
          }
          className="border-amber-200 bg-amber-50 text-amber-700 hover:border-amber-300 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400 dark:hover:bg-amber-500/20"
        >
          <SendSquare className="size-3.5" />
          Gửi gia công ngoài
        </LinkButton>
      ) : (
        <DisabledAction
          label="Gửi gia công ngoài"
          hint={disabledReason}
          size="default"
        >
          <SendSquare className="size-3.5" />
          Gửi gia công ngoài
        </DisabledAction>
      )}
    </RoutePermissionGate>
  );
}

export function BomItemGroupHeader({
  bomItem,
  columnSpan = columnCount,
}: {
  bomItem: Omit<ProductionJobBomItem, 'operations'>;
  columnSpan?: number;
}) {
  const codeLabel = formatCodeRevision(bomItem.code, bomItem.revision);

  return (
    <TableRow
      id={`${bomItem.id}-header`}
      className="h-14 bg-muted/10 hover:bg-muted/15"
    >
      <TableCell colSpan={columnSpan} className="py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border text-muted-foreground">
            {bomItem.image ? (
              <ZoomableImage image={bomItem.image} alt={bomItem.name} />
            ) : (
              <Package className="size-4" />
            )}
          </div>
          <span className="font-mono font-medium text-foreground">
            {codeLabel}
          </span>
          <span className="text-muted-foreground">-</span>
          {bomItem.itemType === 'PRODUCT' && bomItem.itemId ? (
            <Link
              to="/manage/products/$productId"
              params={{ productId: bomItem.itemId }}
              search={{ tab: 'boms' }}
              className="font-medium text-foreground hover:text-primary hover:underline"
              title="Mở sản phẩm"
            >
              {bomItem.name}
            </Link>
          ) : (
            <span className="font-medium text-foreground">{bomItem.name}</span>
          )}
          {bomItem.itemType === 'PRODUCT' && (
            <Badge variant="info" className="whitespace-nowrap">
              Sản phẩm
            </Badge>
          )}
          {bomItem.itemType === 'FG' && (
            <Badge variant="violet" className="whitespace-nowrap">
              <span className="size-1.5 rounded-full bg-current" />
              Lắp ráp thành phẩm
            </Badge>
          )}
        </div>
      </TableCell>
    </TableRow>
  );
}

type OperationRowProps = {
  bomItem: ProductionJobBomItem;
  operation: ProductionJobOperation;
  groupIndex: number;
  operationIndex: number;
  jobStatus: ProductionJobStatus;
  ncrAction: NcrProductionAction | null;
  canRequestSupplies: boolean;
  isAssemblyBlocked: boolean;
  outsourceableByOperationId: Map<string, OutsourceableOperation>;
  isOutsourceableLoading: boolean;
};

function OperationRow({
  bomItem,
  operation,
  groupIndex,
  operationIndex,
  jobStatus,
  ncrAction,
  canRequestSupplies,
  isAssemblyBlocked,
  outsourceableByOperationId,
  isOutsourceableLoading,
}: OperationRowProps) {
  const { productionJobId } = useParams({
    from: '/(authed)/manage_/production-jobs_/$productionJobId',
  });
  const dueDateDisabledReason =
    resolveJobOperationDueDateDisabledReason(jobStatus);
  const canViewReports = useHasPermission('production-execution:read');
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  function openHistory(event: MouseEvent<HTMLTableRowElement>) {
    if (!canViewReports) return;

    const { target, currentTarget } = event;
    if (!(target instanceof Element) || !currentTarget.contains(target)) return;
    if (target.closest('button, a, input, [data-slot="tooltip-trigger"]'))
      return;

    setIsHistoryOpen(true);
  }

  return (
    <>
      <TableRow
        id={operation.id}
        className={cn(
          'h-16 bg-card hover:bg-muted/20',
          canViewReports && 'cursor-pointer',
        )}
        onClick={openHistory}
      >
        <TableCell className="py-3">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
              {groupIndex + 1}.{operationIndex + 1}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  title="Xem lịch sử báo cáo"
                  disabled={!canViewReports}
                  className="text-left font-medium text-foreground enabled:cursor-pointer enabled:hover:underline"
                  onClick={() => setIsHistoryOpen(true)}
                >
                  {operation.name}
                </button>
                <span className="font-mono text-xs text-muted-foreground">
                  ({operation.code})
                </span>
              </div>
              {operation.note ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  {operation.note}
                </p>
              ) : null}
            </div>
          </div>
        </TableCell>
        <TableCell className="text-center">
          <OperationTypeBadge type={operation.type} />
        </TableCell>
        <TableCell className="text-center text-foreground tabular-nums">
          <JobOperationPlannedQuantity operation={operation} />
        </TableCell>
        <TableCell>
          <OperationCompletedQuantityCell operation={operation} />
        </TableCell>
        <TableCell className="text-center text-muted-foreground">
          <OperationSentQuantityCell
            operation={operation}
            outsourceableByOperationId={outsourceableByOperationId}
          />
        </TableCell>
        <TableCell className="text-center">
          <OperationStatusBadge operation={operation} />
        </TableCell>
        <TableCell className="text-center">
          <PermissionGate
            permission="production:update"
            fallback={
              <span className="text-muted-foreground">
                {formatJobOperationDueDate(operation.dueDate)}
              </span>
            }
          >
            <JobOperationDueDateCell
              productionJobId={productionJobId}
              jobOperationId={operation.id}
              dueDate={operation.dueDate}
              disabledReason={dueDateDisabledReason}
            />
          </PermissionGate>
        </TableCell>
        <TableCell className="text-center text-muted-foreground">
          {operation.lastReportedAt === null
            ? '—'
            : format(
                parseISO(operation.lastReportedAt, { in: vnZone }),
                'dd/MM/yyyy HH:mm',
              )}
        </TableCell>
        <TableCell className="text-center">
          <div className="flex items-center justify-center gap-2">
            <OperationReportButton
              bomItem={bomItem}
              operation={operation}
              productionJobId={productionJobId}
              jobStatus={jobStatus}
              isAssemblyBlocked={isAssemblyBlocked}
            />
            <OperationSendActionCell
              operation={operation}
              jobStatus={jobStatus}
              outsourceableByOperationId={outsourceableByOperationId}
              isOutsourceableLoading={isOutsourceableLoading}
            />
            <JobOperationManualCloseAction
              row={{ bomItem, operation }}
              jobStatus={jobStatus}
            />
            <JobOperationActionsMenu
              row={{ bomItem, operation }}
              productionJobId={productionJobId}
              jobStatus={jobStatus}
              ncrAction={ncrAction}
              canRequestSupplies={canRequestSupplies}
            />
          </div>
        </TableCell>
      </TableRow>
      {operation.manualClosedAt !== null ? (
        <TableRow className="bg-card hover:bg-card">
          <TableCell colSpan={columnCount} className="py-2">
            <JobOperationManualCloseNote
              operation={operation}
              jobStatus={jobStatus}
            />
          </TableCell>
        </TableRow>
      ) : null}
      <JobOperationReportHistoryDialog
        productionJobId={productionJobId}
        bomItem={bomItem}
        operation={operation}
        open={isHistoryOpen}
        onOpenChange={setIsHistoryOpen}
      />
    </>
  );
}

type OperationReportButtonProps = Pick<
  OperationRowProps,
  'bomItem' | 'operation' | 'jobStatus' | 'isAssemblyBlocked'
> & {
  productionJobId: string;
};

function OperationReportButton({
  bomItem,
  operation,
  productionJobId,
  jobStatus,
  isAssemblyBlocked,
}: OperationReportButtonProps) {
  if (operation.type === OperationType.OUTSOURCE) return null;

  const disabledReason = resolveJobOperationReportDisabledReason(
    jobStatus,
    operation,
    isAssemblyBlocked,
  );

  return (
    <PermissionGate permission="production-execution:report">
      <JobOperationReportDialog
        productionJobId={productionJobId}
        row={{ bomItem, operation }}
        disabledReason={disabledReason}
        trigger={
          <Button type="button" aria-label="Nhập báo cáo">
            <ClipboardCheck className="size-4" />
          </Button>
        }
        disabledTrigger={
          <DisabledAction
            label="Nhập báo cáo"
            hint={disabledReason ?? undefined}
            size="default"
          >
            <ClipboardCheck className="size-4" />
          </DisabledAction>
        }
      />
    </PermissionGate>
  );
}

export function ProductionJobOperationsTable({
  groups,
  jobStatus,
  ncrAction,
  canRequestSupplies,
  outsourceableByOperationId,
  isOutsourceableLoading,
}: ProductionJobOperationsTableProps) {
  const hasPendingNonFgOperations = useMemo(
    () =>
      groups.some(
        (item) =>
          item.itemType !== 'FG' &&
          item.operations.some((op) => op.completedDate === null),
      ),
    [groups],
  );

  return (
    <div className="p-4 sm:p-5">
      <div className="overflow-x-auto rounded-md border border-border/50">
        <Table aria-label="Danh sách công đoạn">
          <TableHeader className="[&>tr]:h-11 [&>tr]:bg-muted/30 [&>tr]:font-medium [&>tr]:text-muted-foreground [&>tr]:hover:bg-muted/30">
            <TableRow>
              <TableHead
                id="operation"
                className="min-w-52 font-semibold text-foreground"
              >
                CÔNG ĐOẠN
              </TableHead>
              <TableHead
                id="type"
                className="w-32 text-center font-semibold text-foreground"
              >
                LOẠI
              </TableHead>
              <TableHead
                id="plannedQuantity"
                className="w-24 text-center font-semibold text-foreground"
              >
                NHẬN / KH
              </TableHead>
              <TableHead
                id="completedQuantity"
                className="w-32 text-center font-semibold text-foreground"
              >
                SL HOÀN THÀNH
              </TableHead>
              <TableHead
                id="sentQuantity"
                className="w-24 text-center font-semibold text-foreground"
              >
                SL ĐÃ GỬI
              </TableHead>
              <TableHead
                id="status"
                className="w-32 text-center font-semibold text-foreground"
              >
                TRẠNG THÁI
              </TableHead>
              <TableHead
                id="dueDate"
                className="w-32 text-center font-semibold text-foreground"
              >
                HẠN HOÀN THÀNH
              </TableHead>
              <TableHead
                id="lastReportedAt"
                className="w-32 text-center font-semibold text-foreground"
              >
                THỜI GIAN CẬP NHẬT
              </TableHead>
              <TableHead
                id="actions"
                className="w-52 text-center font-semibold text-foreground"
              >
                THAO TÁC
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {groups.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columnCount}>
                  <TableEmpty
                    colSpan={columnCount}
                    title="Chưa có công đoạn nào."
                  />
                </TableCell>
              </TableRow>
            ) : (
              groups.map((bomItem, groupIndex) => (
                <Fragment key={bomItem.id}>
                  <BomItemGroupHeader bomItem={bomItem} />
                  {bomItem.operations.map((operation, operationIndex) => (
                    <OperationRow
                      key={operation.id}
                      bomItem={bomItem}
                      operation={operation}
                      groupIndex={groupIndex}
                      operationIndex={operationIndex}
                      jobStatus={jobStatus}
                      ncrAction={ncrAction}
                      canRequestSupplies={canRequestSupplies}
                      isAssemblyBlocked={
                        bomItem.itemType === 'FG' &&
                        operation.inputQuantity === null &&
                        hasPendingNonFgOperations
                      }
                      outsourceableByOperationId={outsourceableByOperationId}
                      isOutsourceableLoading={isOutsourceableLoading}
                    />
                  ))}
                </Fragment>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
