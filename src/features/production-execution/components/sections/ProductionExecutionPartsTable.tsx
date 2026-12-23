import { ClipboardCheck, SendSquare } from '@solar-icons/react';
import { ClipboardList } from 'lucide-react';
import { type MouseEvent, useState } from 'react';
import { JobOperationActionsMenu } from '@/components/shared/composites/JobOperationActionsMenu';
import { formatJobOperationDueDate } from '@/components/shared/composites/JobOperationDueDateCell';
import {
  JobOperationManualCloseAction,
  JobOperationManualCloseBadge,
  JobOperationManualCloseNote,
  JobOperationRejectedOverBadge,
} from '@/components/shared/composites/JobOperationManualCloseControls';
import { JobOperationPlannedQuantity } from '@/components/shared/composites/JobOperationPlannedQuantity';
import {
  JobOperationReportDialog,
  resolveJobOperationReportDisabledReason,
} from '@/components/shared/composites/JobOperationReportDialog';
import { JobOperationReportHistoryDialog } from '@/components/shared/composites/JobOperationReportHistoryDialog';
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
import { ProductionExecutionImageCell } from '@/features/production-execution/components/primitives/ProductionExecutionJobTableCells';
import type { PartRow } from '@/features/production-execution/constants/production-execution-parts';
import { decimalFormatter } from '@/lib/currency';
import type { NcrProductionAction } from '@/lib/types/ncr.type';
import { OperationType } from '@/lib/types/operation.type';
import type { OutsourceableOperation } from '@/lib/types/outsourcing-order.type';
import type { ProductionJobStatus } from '@/lib/types/production-job.type';
import {
  cn,
  formatCodeRevision,
  resolveOutsourcingDisabledReason,
} from '@/lib/utils';

const columnCount = 11;
type ProductionExecutionPartsTableProps = {
  productionJobId: string;
  rows: PartRow[];
  jobStatus: ProductionJobStatus;
  ncrAction: NcrProductionAction | null;
  outsourceableByOperationId: Map<string, OutsourceableOperation>;
  isOutsourceableLoading: boolean;
  hasSearchTerm: boolean;
};

export function ProductionExecutionPartsTable({
  productionJobId,
  rows,
  jobStatus,
  ncrAction,
  outsourceableByOperationId,
  isOutsourceableLoading,
  hasSearchTerm,
}: ProductionExecutionPartsTableProps) {
  const hasPendingNonFgOperations = rows.some(
    ({ bomItem, operation }) =>
      bomItem.itemType !== 'FG' && operation.completedDate === null,
  );

  return (
    <div className="@container overflow-x-auto rounded-md border border-border/50 bg-card">
      <Table aria-label="Danh sách chi tiết sản phẩm trong Job">
        <TableHeader className="[&>tr]:h-12 [&>tr]:bg-muted/40 [&>tr]:hover:bg-muted/40">
          <TableRow>
            <TableHead className="w-12 text-center font-semibold text-foreground">
              #
            </TableHead>
            <TableHead className="w-20 text-center font-semibold text-foreground">
              Hình ảnh
            </TableHead>
            <TableHead className="min-w-32 font-semibold text-foreground">
              Mã sản phẩm
            </TableHead>
            <TableHead className="min-w-44 font-semibold text-foreground">
              Tên sản phẩm
            </TableHead>
            <TableHead className="w-24 text-center font-semibold text-foreground">
              Nhận / KH
            </TableHead>
            <TableHead className="w-32 text-center font-semibold text-foreground">
              SL hoàn thành
            </TableHead>
            <TableHead className="w-28 text-center font-semibold text-foreground">
              SL không đạt
            </TableHead>
            <TableHead className="w-36 text-center font-semibold text-foreground">
              Ngày hoàn thành
            </TableHead>
            <TableHead className="w-36 text-center font-semibold text-foreground">
              Hạn hoàn thành
            </TableHead>
            <TableHead className="w-36 text-center font-semibold text-foreground">
              Công đoạn tiếp theo
            </TableHead>
            <TableHead className="w-44 text-center font-semibold text-foreground">
              Thao tác
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columnCount}>
                <TableEmpty
                  colSpan={columnCount}
                  icon={ClipboardList}
                  title={
                    hasSearchTerm
                      ? 'Không có sản phẩm nào khớp từ khóa.'
                      : 'Công đoạn này chưa có sản phẩm nào trong Job.'
                  }
                />
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row, index) => (
              <PartTableRow
                key={row.operation.id}
                productionJobId={productionJobId}
                row={row}
                index={index}
                jobStatus={jobStatus}
                ncrAction={ncrAction}
                isAssemblyBlocked={
                  row.bomItem.itemType === 'FG' &&
                  row.operation.inputQuantity === null &&
                  hasPendingNonFgOperations
                }
                outsourceableByOperationId={outsourceableByOperationId}
                isOutsourceableLoading={isOutsourceableLoading}
              />
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

type PartTableRowProps = {
  productionJobId: string;
  row: PartRow;
  index: number;
  jobStatus: ProductionJobStatus;
  ncrAction: NcrProductionAction | null;
  isAssemblyBlocked: boolean;
  outsourceableByOperationId: Map<string, OutsourceableOperation>;
  isOutsourceableLoading: boolean;
};

function PartTableRow({
  productionJobId,
  row,
  index,
  jobStatus,
  ncrAction,
  isAssemblyBlocked,
  outsourceableByOperationId,
  isOutsourceableLoading,
}: PartTableRowProps) {
  const { bomItem, operation } = row;
  const outsourceable =
    operation.type === OperationType.OUTSOURCE
      ? outsourceableByOperationId.get(operation.id)
      : undefined;
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  function openHistory(event: MouseEvent<HTMLTableRowElement>) {
    const { target, currentTarget } = event;
    if (!(target instanceof Element) || !currentTarget.contains(target)) return;
    if (target.closest('button, a, [data-slot="tooltip-trigger"]')) return;

    setIsHistoryOpen(true);
  }

  return (
    <>
      <TableRow
        className="h-16 cursor-pointer bg-card hover:bg-muted/25"
        onClick={openHistory}
      >
        <TableCell className="text-center text-muted-foreground tabular-nums">
          {index + 1}
        </TableCell>
        <TableCell>
          <div className="flex justify-center">
            <ProductionExecutionImageCell image={bomItem.image} />
          </div>
        </TableCell>
        <TableCell className="font-mono">
          {formatCodeRevision(bomItem.code, bomItem.revision)}
        </TableCell>
        <TableCell className="font-medium text-foreground">
          <button
            type="button"
            title="Xem lịch sử báo cáo"
            className="cursor-pointer text-left hover:underline"
            onClick={() => setIsHistoryOpen(true)}
          >
            {bomItem.name}
          </button>
          {operation.isReady && (
            <Badge variant="info" className="ml-2">
              Sẵn sàng
            </Badge>
          )}
          {operation.manualClosedAt !== null && (
            <span className="ml-2 inline-flex">
              <JobOperationManualCloseBadge operation={operation} />
            </span>
          )}
        </TableCell>
        <TableCell className="text-center tabular-nums">
          <JobOperationPlannedQuantity operation={operation} />
        </TableCell>
        <TableCell className="text-center tabular-nums">
          <span className="font-medium text-foreground">
            {decimalFormatter.format(operation.completedQuantity)}
          </span>
          {outsourceable && (
            <p className="text-xs text-muted-foreground">
              Đã gửi {decimalFormatter.format(outsourceable.sentQuantity)}/
              {decimalFormatter.format(operation.plannedQuantity)}
            </p>
          )}
        </TableCell>
        <TableCell
          className={cn(
            'text-center tabular-nums',
            operation.rejectedQuantity > 0
              ? 'font-medium text-destructive'
              : 'text-muted-foreground',
          )}
        >
          {decimalFormatter.format(operation.rejectedQuantity)}
          {operation.isRejectedOverAllowance && (
            <p className="mt-1">
              <JobOperationRejectedOverBadge operation={operation} />
            </p>
          )}
        </TableCell>
        <TableCell className="text-center text-muted-foreground">
          {formatJobOperationDueDate(operation.completedDate)}
        </TableCell>
        <TableCell className="text-center text-muted-foreground">
          {formatJobOperationDueDate(operation.dueDate)}
        </TableCell>
        <TableCell className="text-center">
          {operation.nextOperationName ?? '—'}
        </TableCell>
        <TableCell className="text-center">
          <PartActionCell
            productionJobId={productionJobId}
            row={row}
            jobStatus={jobStatus}
            ncrAction={ncrAction}
            isAssemblyBlocked={isAssemblyBlocked}
            outsourceable={outsourceable}
            isOutsourceableLoading={isOutsourceableLoading}
          />
        </TableCell>
      </TableRow>
      {operation.manualClosedAt !== null ? (
        <TableRow className="bg-card hover:bg-card">
          <TableCell colSpan={columnCount} className="py-2">
            <div className="sticky left-0 w-[calc(100cqw-1rem)]">
              <JobOperationManualCloseNote
                operation={operation}
                jobStatus={jobStatus}
              />
            </div>
          </TableCell>
        </TableRow>
      ) : null}
      <JobOperationReportHistoryDialog
        productionJobId={productionJobId}
        bomItem={row.bomItem}
        operation={row.operation}
        open={isHistoryOpen}
        onOpenChange={setIsHistoryOpen}
      />
    </>
  );
}

type PartActionCellProps = {
  productionJobId: string;
  row: PartRow;
  jobStatus: ProductionJobStatus;
  ncrAction: NcrProductionAction | null;
  isAssemblyBlocked: boolean;
  outsourceable: OutsourceableOperation | undefined;
  isOutsourceableLoading: boolean;
};

function PartActionCell({
  productionJobId,
  row,
  jobStatus,
  ncrAction,
  isAssemblyBlocked,
  outsourceable,
  isOutsourceableLoading,
}: PartActionCellProps) {
  const { operation } = row;

  return (
    <div className="flex items-center justify-center gap-2">
      {operation.type === OperationType.OUTSOURCE ? (
        <OutsourceSendButton
          productionJobId={productionJobId}
          operationId={operation.operationId}
          disabledReason={resolveOutsourcingDisabledReason(
            jobStatus,
            operation,
            outsourceable !== undefined && outsourceable.remainingQuantity <= 0,
            isOutsourceableLoading,
          )}
        />
      ) : (
        <PartReportButton
          productionJobId={productionJobId}
          row={row}
          jobStatus={jobStatus}
          isAssemblyBlocked={isAssemblyBlocked}
        />
      )}
      <JobOperationManualCloseAction row={row} jobStatus={jobStatus} />
      <JobOperationActionsMenu
        row={row}
        productionJobId={productionJobId}
        jobStatus={jobStatus}
        ncrAction={ncrAction}
      />
    </div>
  );
}

type PartReportButtonProps = {
  productionJobId: string;
  row: PartRow;
  jobStatus: ProductionJobStatus;
  isAssemblyBlocked: boolean;
};

function PartReportButton({
  productionJobId,
  row,
  jobStatus,
  isAssemblyBlocked,
}: PartReportButtonProps) {
  const { operation } = row;
  const disabledReason = resolveJobOperationReportDisabledReason(
    jobStatus,
    operation,
    isAssemblyBlocked,
  );

  return (
    <PermissionGate permission="production-execution:report">
      <JobOperationReportDialog
        productionJobId={productionJobId}
        row={row}
        disabledReason={disabledReason}
        trigger={
          <Button type="button" size="sm" className="text-xs">
            <ClipboardCheck className="size-4" />
            Cập nhật
          </Button>
        }
        disabledTrigger={
          <DisabledAction
            label="Cập nhật"
            hint={disabledReason ?? undefined}
            size="sm"
            className="text-xs"
          >
            <ClipboardCheck className="size-4" />
            Cập nhật
          </DisabledAction>
        }
      />
    </PermissionGate>
  );
}

type OutsourceSendButtonProps = {
  productionJobId: string;
  operationId: string | null;
  disabledReason: string | null;
};

function OutsourceSendButton({
  productionJobId,
  operationId,
  disabledReason,
}: OutsourceSendButtonProps) {
  return (
    <RoutePermissionGate route="/manage/outsourcing-orders/create">
      {disabledReason === null ? (
        <LinkButton
          to="/manage/outsourcing-orders/create"
          search={
            operationId ? { productionJobId, operationId } : { productionJobId }
          }
          size="sm"
          className="border-amber-200 bg-amber-50 text-amber-700 text-xs hover:border-amber-300 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400 dark:hover:bg-amber-500/20"
        >
          <SendSquare className="size-3.5" />
          Gửi gia công ngoài
        </LinkButton>
      ) : (
        <DisabledAction
          label="Gửi gia công ngoài"
          hint={disabledReason}
          size="sm"
          className="text-xs"
        >
          <SendSquare className="size-3.5" />
          Gửi gia công ngoài
        </DisabledAction>
      )}
    </RoutePermissionGate>
  );
}
