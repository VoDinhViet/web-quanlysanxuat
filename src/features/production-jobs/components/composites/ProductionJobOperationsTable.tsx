import { ClipboardCheck, SendSquare } from '@solar-icons/react';
import { Link, useParams } from '@tanstack/react-router';
import { format, parseISO } from 'date-fns';
import { ClipboardMinus, LockKeyhole, Package } from 'lucide-react';
import { Fragment, useMemo } from 'react';
import { CreateOperationNcrDialog } from '@/components/shared/composites/CreateOperationNcrDialog';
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
import {
  JobOperationReportDialog,
  resolveJobOperationReportDisabledReason,
} from '@/components/shared/composites/JobOperationReportDialog';
import { ZoomableImage } from '@/components/shared/composites/ZoomableImage';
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { decimalFormatter } from '@/lib/currency';
import { vnZone } from '@/lib/time';
import { InventoryRequisitionType } from '@/lib/types/inventory-requisition.type';
import { OperationType, operationTypeLabels } from '@/lib/types/operation.type';
import type { OutsourceableOperation } from '@/lib/types/outsourcing-order.type';
import type {
  ProductionJobBomItem,
  ProductionJobOperation,
  ProductionJobStatus,
} from '@/lib/types/production-job.type';
import { cn, formatCodeRevision } from '@/lib/utils';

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

// Exported alongside the label/description maps below so ProductionJobOperationsLegend.tsx can
// reuse the exact same colors/threshold wording instead of re-deriving them — the legend must
// never drift from what the badge actually renders.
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

// The numeric threshold each status above actually maps to — spelled out for the legend, not
// shown on the badge itself (the badge only has room for `label`).
export const operationProgressStatusDescriptions: Record<
  OperationProgressStatus,
  string
> = {
  NOT_STARTED: 'SL hoàn thành = 0',
  IN_PROGRESS: 'SL hoàn thành lớn hơn 0 và nhỏ hơn SL kế hoạch',
  COMPLETED: 'SL hoàn thành đạt đủ SL kế hoạch',
};

// `completedDate` được server set đúng lúc `completedQuantity` đạt `plannedQuantity` (chốt E088)
// nên dùng thẳng nó cho trạng thái "Hoàn thành" thay vì so sánh lại 2 số.
function resolveOperationProgressStatus(
  operation: ProductionJobOperation,
): OperationProgressStatus {
  if (operation.completedDate !== null) return 'COMPLETED';
  if (operation.completedQuantity > 0) return 'IN_PROGRESS';
  return 'NOT_STARTED';
}

// A hand-closed operation keeps the "Hoàn thành" label but turns amber with a lock, so one badge
// tells both "done" and "done by hand"; the banner row below explains why.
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
  canRequestSupplies: boolean;
  outsourceableByOperationId: Map<string, OutsourceableOperation>;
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

// SL hoàn thành/không đạt chỉ đọc — nhập qua nút "Nhập báo cáo" ở cột THAO TÁC (cộng dồn, kèm
// ngày/ghi chú/ảnh và một dòng nhật ký), không còn form sửa tại chỗ ghi đè 2 số như trước.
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

// SL đã gửi/còn được phép gửi gia công ngoài — không có trên chính DTO này (Production không
// ghi/biết gì về OS-OUT), Tab ghép sẵn từ route popup OS-OUT rồi truyền xuống dạng Map theo
// `productionJobOperationId`. Trống nếu chưa từng gửi (chưa có dòng OS-OUT nào) — coi như còn
// nguyên định mức.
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

// Điều hướng thật sang wizard tạo OS-OUT có sẵn (/manage/outsourcing-orders/create), lọc sẵn
// đúng Job (và Công đoạn nếu còn liên kết catalog — operationId có thể null nếu snapshot mất
// liên kết) ở bước chọn — Production không tự tạo phiếu OS-OUT (docs/domains/production.md).
// Chỉ hiện với công đoạn Gia công ngoài; ẩn hẳn nếu người dùng không có quyền outsourcing:create.
// Khoá nút (kèm tooltip) khi đã gửi đủ định mức (`remainingQuantity <= 0`, đọc từ cùng Map dùng
// cho cột SL ĐÃ GỬI) — chưa từng gửi (không có trong Map) coi như còn nguyên định mức, vẫn bấm
// được. `productionJobId` đọc thẳng qua useParams (route param sẵn có của trang) thay vì nhận qua
// prop — cùng idiom PurchaseRequestItemCells.tsx đọc purchaseRequestId.
function OperationSendActionCell({
  operation,
  outsourceableByOperationId,
}: {
  operation: ProductionJobOperation;
  outsourceableByOperationId: Map<string, OutsourceableOperation>;
}) {
  const { productionJobId } = useParams({
    from: '/(authed)/manage_/production-jobs_/$productionJobId',
  });

  if (operation.type !== OperationType.OUTSOURCE) return null;

  const outsourceable = outsourceableByOperationId.get(operation.id);
  const isFullySent =
    outsourceable !== undefined && outsourceable.remainingQuantity <= 0;

  // Đồng bộ màu amber với badge LOẠI "Gia công ngoài" ở trên — nhận ra ngay nút này thuộc về
  // đúng loại công đoạn nào, thay vì màu mặc định như mọi nút khác.
  const amberClassName = cn(
    !isFullySent &&
      'border-amber-200 bg-amber-50 text-amber-700 hover:border-amber-300 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400 dark:hover:bg-amber-500/20',
  );

  const button = isFullySent ? (
    <Button type="button" disabled className={amberClassName}>
      <SendSquare className="size-3.5" />
      Gửi gia công ngoài
    </Button>
  ) : (
    <LinkButton
      to="/manage/outsourcing-orders/create"
      search={
        operation.operationId
          ? { productionJobId, operationId: operation.operationId }
          : { productionJobId }
      }
      className={amberClassName}
    >
      <SendSquare className="size-3.5" />
      Gửi gia công ngoài
    </LinkButton>
  );

  return (
    <RoutePermissionGate route="/manage/outsourcing-orders/create">
      {isFullySent ? (
        <Tooltip>
          <TooltipTrigger
            render={<span className="inline-block">{button}</span>}
          />
          <TooltipContent>Đã gửi đủ định mức</TooltipContent>
        </Tooltip>
      ) : (
        button
      )}
    </RoutePermissionGate>
  );
}

// One snapshot node's group header ahead of its operation lines: image, code · revision and name.
// A nested product (`PRODUCT`) links to its product; the `FG` node is the Job product's own
// assembly, always last.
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
  canRequestSupplies: boolean;
  isAssemblyBlocked?: boolean;
  outsourceableByOperationId: Map<string, OutsourceableOperation>;
};

// One operation row — split out of ProductionJobOperationsTable's render (code-quality.md: split
// over ~150 lines), mirror BomItemGroupHeader being its own component for the group header above
// it. `groupIndex`/`operationIndex` are 0-based positions the caller's `.map()` already tracks —
// formatted here (not pre-joined by the caller) so numbering stays colocated with its own cell.
function OperationRow({
  bomItem,
  operation,
  groupIndex,
  operationIndex,
  jobStatus,
  canRequestSupplies,
  isAssemblyBlocked,
  outsourceableByOperationId,
}: OperationRowProps) {
  const { productionJobId } = useParams({
    from: '/(authed)/manage_/production-jobs_/$productionJobId',
  });
  const reportDisabledReason = resolveJobOperationReportDisabledReason(
    jobStatus,
    operation.type,
    isAssemblyBlocked,
    operation.manualClosedAt !== null,
  );
  const dueDateDisabledReason =
    resolveJobOperationDueDateDisabledReason(jobStatus);

  return (
    <>
      <TableRow id={operation.id} className="h-16 bg-card hover:bg-muted/20">
        <TableCell className="py-3">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
              {groupIndex + 1}.{operationIndex + 1}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-medium text-foreground">
                  {operation.name}
                </span>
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
          {decimalFormatter.format(operation.plannedQuantity)}
          {operation.inputQuantity !== null && (
            <p className="text-xs text-muted-foreground">
              Đầu vào {decimalFormatter.format(operation.inputQuantity)}
            </p>
          )}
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
            {operation.type !== OperationType.OUTSOURCE ? (
              <PermissionGate permission="production:update">
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <JobOperationReportDialog
                        productionJobId={productionJobId}
                        row={{ bomItem, operation }}
                        disabledReason={reportDisabledReason}
                        trigger={
                          <Button type="button" aria-label="Nhập báo cáo">
                            <ClipboardCheck className="size-4" />
                          </Button>
                        }
                      />
                    }
                  />
                  <TooltipContent>
                    {reportDisabledReason ?? 'Nhập báo cáo hoàn thành'}
                  </TooltipContent>
                </Tooltip>
              </PermissionGate>
            ) : null}
            {canRequestSupplies ? (
              <RoutePermissionGate route="/manage/inventory-requisitions/create">
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <LinkButton
                        to="/manage/inventory-requisitions/create"
                        search={{
                          type: InventoryRequisitionType.PRODUCTION,
                          productionJobId,
                          productionJobOperationId: operation.id,
                        }}
                        variant="outline"
                        aria-label="Lãnh vật tư"
                      >
                        <ClipboardMinus className="size-4" />
                      </LinkButton>
                    }
                  />
                  <TooltipContent>Lãnh vật tư cho công đoạn</TooltipContent>
                </Tooltip>
              </RoutePermissionGate>
            ) : null}
            <CreateOperationNcrDialog
              row={{ bomItem, operation }}
              productionJobId={productionJobId}
              jobStatus={jobStatus}
            />
            <JobOperationManualCloseAction
              row={{ bomItem, operation }}
              jobStatus={jobStatus}
            />
            <OperationSendActionCell
              operation={operation}
              outsourceableByOperationId={outsourceableByOperationId}
            />
          </div>
        </TableCell>
      </TableRow>
      {operation.manualClosedAt !== null ? (
        <TableRow className="bg-warning-soft hover:bg-warning-soft">
          <TableCell colSpan={columnCount} className="py-3">
            <JobOperationManualCloseNote
              operation={operation}
              jobStatus={jobStatus}
            />
          </TableCell>
        </TableRow>
      ) : null}
    </>
  );
}

// Công đoạn as-used của Job (GET /production-jobs/:jobId/operations) — backend đã nhóm sẵn theo
// BOM item, mỗi phần tử mảng là một BOM item kèm operations[] của riêng nó (không cần tự dựng
// nhóm ở FE nữa). Mỗi BOM item hiện một khối header (BomItemGroupHeader) rồi tới các dòng công đoạn
// của riêng nó (OperationRow), theo thứ tự backend trả (đã sort sortOrder/createdAt). "SL KẾ
// HOẠCH" đọc thẳng `plannedQuantity` — cùng một BOM item thì mọi công đoạn của nó có cùng số. 9
// cột tách bạch: CÔNG ĐOẠN (STT + tên/mã/ghi chú), LOẠI (Trong xưởng/Gia công ngoài — 1 BOM item
// có thể có cả 2), SL KẾ HOẠCH, SL HOÀN THÀNH (chỉ đọc — "Đạt"/"NG"), SL ĐÃ GỬI (chỉ dòng Gia
// công ngoài — ghép từ `outsourceableByOperationId`, xem OperationSentQuantityCell), TRẠNG THÁI
// (Chưa bắt đầu/Đang thực hiện/Hoàn thành — suy từ completedQuantity/completedDate, không phải
// field riêng trên DTO), HẠN HOÀN THÀNH (kế hoạch — DatePicker inline, ghi đè ngay khi chọn qua
// PATCH .../due-date, xem JobOperationDueDateCell.tsx; gate quyền qua PermissionGate ngay ở đây,
// không đẩy vào component dùng chung), THỜI GIAN CẬP NHẬT (giờ server tự ghi lúc báo cáo tự chọn, không phải
// ngày lưu), THAO TÁC ("Nhập báo cáo" ở mọi dòng — cộng dồn SL, kèm ngày/ghi chú/ảnh và một dòng nhật ký,
// xem JobOperationReportDialog.tsx — cùng dialog với màn "Thực hiện sản xuất"; dòng Gia công
// ngoài có thêm nút Gửi gia công ngoài, khoá khi đã gửi đủ định mức, xem
// OperationSendActionCell). "Yêu cầu OQC" không còn ở đây nữa — đã gộp thành 1 nút duy nhất ở
// header chi tiết Job (ProductionJobDetailHeader.tsx), disabled ngoài Job WAITING_QC (mọi công
// đoạn đã hoàn thành). Khung viền `rounded-md border` quanh bảng + border-r/border-b có sẵn từ
// Table primitive, khớp khuôn các bảng khác trong repo (`ProductionOrderItemsCard.tsx`,
// `InventoryIssuesTable.tsx`).
export function ProductionJobOperationsTable({
  groups,
  jobStatus,
  canRequestSupplies,
  outsourceableByOperationId,
}: ProductionJobOperationsTableProps) {
  // Bước Lắp ráp (node itemType = 'FG') chỉ mở khi mọi chi tiết khác (non-FG) đã hoàn thành (E210).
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
                SL KẾ HOẠCH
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
                      canRequestSupplies={canRequestSupplies}
                      isAssemblyBlocked={
                        bomItem.itemType === 'FG' &&
                        operation.inputQuantity === null &&
                        hasPendingNonFgOperations
                      }
                      outsourceableByOperationId={outsourceableByOperationId}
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
