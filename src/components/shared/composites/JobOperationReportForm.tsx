import { revalidateLogic } from '@tanstack/react-form';
import { CircleCheck, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { JobOperationReportEvidenceField } from '@/components/shared/composites/JobOperationReportEvidenceField';
import {
  OperationSupplyShortage,
  useOperationSupplyStatus,
} from '@/components/shared/composites/OperationSupplyShortage';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  useCloseJobOperation,
  useCreateJobOperationReport,
} from '@/features/production-jobs/api';
import { useAppForm } from '@/hooks/use-app-form';
import { useHasPermission } from '@/hooks/use-permissions';
import { createJobOperationReportSchema } from '@/lib/create-job-operation-report.schema';
import { decimalFormatter } from '@/lib/currency';
import type { FileFieldValue } from '@/lib/file-field.schema';
import type { JobOperationReportRow } from '@/lib/types/production-job.type';
import {
  getRequiredQuantity,
  hasReachedRequiredQuantity,
  roundDecimal,
} from '@/lib/utils';

type JobOperationReportFormProps = {
  row: JobOperationReportRow;
  productionJobId: string;
  // null = có thể báo cáo; ngược lại là lý do bị khoá, hiện thay cho khối input thay vì để người
  // dùng bấm rồi mới báo lỗi từ BE.
  disabledReason: string | null;
  onClose: () => void;
};

// Nội dung dialog "Nhập báo cáo hoàn thành" — dùng chung bởi 2 màn (qua
// JobOperationReportDialog.tsx bọc ngoài): bảng "DANH SÁCH COMPONENT" của "Thực hiện sản xuất"
// (ProductionExecutionPartsTableColumns.tsx) và bảng "Công đoạn sản xuất" của Job detail
// (ProductionJobOperationsTable.tsx). Tên component khớp be-quanlysanxuat's
// `createJobOperationReport` (ProductionExecutionService).
export function JobOperationReportForm({
  row,
  productionJobId,
  disabledReason,
  onClose,
}: JobOperationReportFormProps) {
  const { bomItem, operation } = row;
  const { mutateAsync: createReport, isPending } =
    useCreateJobOperationReport();
  const { mutate: closeOperation, isPending: isClosing } =
    useCloseJobOperation();
  const canClose = useHasPermission('production-execution:close');
  // After a save that reaches the required quantity, ask whether to close the operation.
  const [closePrompt, setClosePrompt] = useState<{
    completedQuantity: number;
    rejectedQuantity: number;
  } | null>(null);

  // NG-threshold Job: good + NG together are capped by the input (E376), and the operation closes
  // once the good quantity reaches `requiredQuantity`. Legacy Job: good is capped by the plan
  // (E256) and NG is free, so a shortfall can be made up.
  const requiredQuantity = getRequiredQuantity(operation);
  const remainingInput = Math.max(
    0,
    (operation.inputQuantity ?? 0) -
      operation.completedQuantity -
      operation.rejectedQuantity,
  );
  const remainingPlanned = Math.max(
    0,
    operation.plannedQuantity - operation.completedQuantity,
  );

  const plannedText = decimalFormatter.format(operation.plannedQuantity);
  const remainingPlannedText = decimalFormatter.format(remainingPlanned);
  const remainingInputText = decimalFormatter.format(remainingInput);
  const legacyLimitError =
    remainingPlanned === 0
      ? `Công đoạn đã đạt đủ kế hoạch (${plannedText} pcs), không thể nhập thêm SL hoàn thành.`
      : `SL hoàn thành lần này không được vượt quá ${remainingPlannedText} pcs còn lại (kế hoạch: ${plannedText} pcs).`;
  const limitError =
    requiredQuantity === null
      ? legacyLimitError
      : `SL đạt + SL không đạt không được vượt quá ${remainingInputText} pcs đầu vào còn nhận.`;
  const legacyCompletedHint =
    remainingPlanned > 0
      ? `Còn lại: ${remainingPlannedText} / ${plannedText} pcs`
      : `Đã đủ kế hoạch: ${plannedText} pcs`;
  const completedHint =
    requiredQuantity === null
      ? legacyCompletedHint
      : `Yêu cầu ${decimalFormatter.format(requiredQuantity)} pcs · còn nhận ${remainingInputText} / ${decimalFormatter.format(operation.inputQuantity ?? 0)}`;

  const form = useAppForm({
    defaultValues: {
      jobOperationId: operation.id,
      completedQuantityDelta: 0,
      rejectedQuantityDelta: 0,
      note: '',
      images: [] as FileFieldValue[],
    },
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: createJobOperationReportSchema
        .refine(
          (value) =>
            requiredQuantity === null
              ? value.completedQuantityDelta <= remainingPlanned
              : value.completedQuantityDelta + value.rejectedQuantityDelta <=
                remainingInput,
          { error: limitError, path: ['completedQuantityDelta'] },
        )
        .refine(
          (value) =>
            value.completedQuantityDelta > 0 || value.rejectedQuantityDelta > 0,
          {
            error: 'Vui lòng nhập SL đạt hoặc SL không đạt lớn hơn 0.',
            path: ['completedQuantityDelta'],
          },
        ),
    },
    onSubmit: ({ value }) =>
      createReport(
        { ...value, note: value.note.trim() || undefined },
        {
          onSuccess: () => {
            const completedQuantity = roundDecimal(
              operation.completedQuantity + value.completedQuantityDelta,
            );

            if (
              requiredQuantity !== null &&
              hasReachedRequiredQuantity({ ...operation, completedQuantity }) &&
              canClose
            ) {
              setClosePrompt({
                completedQuantity,
                rejectedQuantity: roundDecimal(
                  operation.rejectedQuantity + value.rejectedQuantityDelta,
                ),
              });
            } else {
              onClose();
            }
          },
        },
      ).catch(() => undefined),
  });

  return (
    <>
      <DialogHeader className="gap-0.5">
        <DialogTitle className="text-base">{bomItem.name}</DialogTitle>
        <DialogDescription className="text-xs">
          <span className="font-mono">{bomItem.code}</span>
          <span className="mx-1.5">·</span>
          Công đoạn:{' '}
          <span className="font-medium text-foreground">{operation.name}</span>
        </DialogDescription>
      </DialogHeader>

      <PermissionGate
        permission="production-execution:report"
        fallback={
          <Alert className="border-warning/30 bg-warning/10 py-2.5">
            <TriangleAlert className="text-warning" />
            <AlertDescription className="text-xs text-warning/90">
              Bạn không có quyền nhập báo cáo hoàn thành công đoạn.
            </AlertDescription>
          </Alert>
        }
      >
        {closePrompt !== null ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-success-soft text-success-ink">
                <CircleCheck className="size-5" />
              </span>
              <div className="min-w-0 space-y-0.5">
                <p className="font-medium text-foreground text-sm">
                  Đã lưu báo cáo, công đoạn đạt mức yêu cầu
                </p>
                <p className="text-muted-foreground text-xs leading-normal">
                  Đóng công đoạn để chuyển sang bước tiếp theo. Sau khi đóng
                  không nhập báo cáo thêm được cho tới khi mở lại.
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-3 gap-2 rounded-md border border-border/60 bg-muted/20 p-3 text-center text-xs">
              <div>
                <dt className="text-muted-foreground">Yêu cầu</dt>
                <dd className="font-medium text-foreground tabular-nums">
                  {decimalFormatter.format(requiredQuantity ?? 0)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Đạt</dt>
                <dd className="font-semibold text-success-ink tabular-nums">
                  {decimalFormatter.format(closePrompt.completedQuantity)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">NG</dt>
                <dd className="font-medium text-foreground tabular-nums">
                  {decimalFormatter.format(closePrompt.rejectedQuantity)}
                </dd>
              </div>
            </dl>

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={isClosing}
                onClick={onClose}
              >
                Chưa đóng
              </Button>
              <Button
                type="button"
                disabled={isClosing}
                onClick={() =>
                  closeOperation(
                    { jobOperationId: operation.id, reason: '' },
                    { onSuccess: onClose },
                  )
                }
              >
                {isClosing
                  ? 'Đang đóng...'
                  : `Đóng công đoạn ${operation.name}`}
              </Button>
            </DialogFooter>
          </div>
        ) : disabledReason !== null ? (
          <Alert className="border-warning/30 bg-warning/10 py-2.5">
            <TriangleAlert className="text-warning" />
            <AlertDescription className="text-xs text-warning/90">
              {disabledReason}
            </AlertDescription>
          </Alert>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              event.stopPropagation();
              if (form.state.isSubmitting) return;
              void form.handleSubmit();
            }}
            noValidate
            className="space-y-4"
          >
            <div className="grid grid-cols-2 gap-3">
              <form.AppField name="completedQuantityDelta">
                {(field) => (
                  <field.NumberField
                    label="✓ SL đạt"
                    description={completedHint}
                    placeholder="0"
                    disabled={isPending}
                  />
                )}
              </form.AppField>

              <form.AppField name="rejectedQuantityDelta">
                {(field) => (
                  <field.NumberField
                    label="✗ SL không đạt"
                    description={
                      requiredQuantity === null
                        ? 'Không giới hạn SL'
                        : 'Tính vào đầu vào còn nhận'
                    }
                    placeholder="0"
                    disabled={isPending}
                  />
                )}
              </form.AppField>
            </div>

            <form.Subscribe
              selector={(state) => ({
                rejectedQuantityDelta: state.values.rejectedQuantityDelta,
              })}
            >
              {({ rejectedQuantityDelta }) => (
                <RejectedOverAllowanceNotice
                  operation={operation}
                  rejectedQuantityDelta={rejectedQuantityDelta}
                />
              )}
            </form.Subscribe>

            <form.Subscribe
              selector={(state) =>
                (state.values.completedQuantityDelta || 0) +
                (state.values.rejectedQuantityDelta || 0)
              }
            >
              {(quantity) => (
                <OperationSupplyShortage
                  jobOperationId={operation.id}
                  productionJobId={productionJobId}
                  quantity={quantity}
                />
              )}
            </form.Subscribe>

            <form.AppField name="note">
              {(field) => (
                <field.TextareaField
                  label="Ghi chú"
                  placeholder="Nhập ghi chú (nếu có)"
                  maxLength={500}
                  disabled={isPending}
                />
              )}
            </form.AppField>

            <form.AppField name="images">
              {(field) => (
                <JobOperationReportEvidenceField
                  value={field.state.value}
                  onChange={field.handleChange}
                  disabled={isPending}
                />
              )}
            </form.AppField>

            <DialogFooter className="gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={onClose}
              >
                Hủy
              </Button>
              <form.Subscribe
                selector={(state) =>
                  (state.values.completedQuantityDelta || 0) +
                  (state.values.rejectedQuantityDelta || 0)
                }
              >
                {(quantity) => (
                  <ReportSubmitButton
                    jobOperationId={operation.id}
                    quantity={quantity}
                    isPending={isPending}
                  />
                )}
              </form.Subscribe>
            </DialogFooter>
          </form>
        )}
      </PermissionGate>
    </>
  );
}

type ReportSubmitButtonProps = {
  jobOperationId: string;
  quantity: number;
  isPending: boolean;
};

// Locked while the typed quantity needs supplies that were not issued; the server checks again.
function ReportSubmitButton({
  jobOperationId,
  quantity,
  isPending,
}: ReportSubmitButtonProps) {
  const { isBlocked } = useOperationSupplyStatus(jobOperationId, quantity);

  return (
    <Button type="submit" disabled={isPending || isBlocked}>
      {isPending ? 'Đang lưu...' : 'Lưu báo cáo'}
    </Button>
  );
}

type RejectedOverAllowanceNoticeProps = {
  operation: JobOperationReportRow['operation'];
  rejectedQuantityDelta: number;
};

// Warning only: the report still saves when NG goes past the production order's allowance.
function RejectedOverAllowanceNotice({
  operation,
  rejectedQuantityDelta,
}: RejectedOverAllowanceNoticeProps) {
  const { allowedRejectedQuantity } = operation;
  if (allowedRejectedQuantity === null) return null;

  const totalRejected = roundDecimal(
    operation.rejectedQuantity + rejectedQuantityDelta,
  );
  if (totalRejected <= allowedRejectedQuantity) return null;

  return (
    <Alert className="border-warning/30 bg-warning/10 py-2.5">
      <TriangleAlert className="text-warning" />
      <AlertDescription className="text-xs text-warning/90">
        {`Tổng NG ${decimalFormatter.format(totalRejected)} pcs vượt mức cho phép ${decimalFormatter.format(allowedRejectedQuantity)} pcs của lệnh sản xuất. Báo cáo vẫn được lưu.`}
      </AlertDescription>
    </Alert>
  );
}
