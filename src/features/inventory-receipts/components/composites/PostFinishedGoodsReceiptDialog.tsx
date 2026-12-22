import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { NumericFormat } from 'react-number-format';
import { toast } from 'sonner';

import { Pagination } from '@/components/shared/composites/Pagination';
import { StockQualityBadge } from '@/components/shared/primitives/StockQualityBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { finishedGoodsReceiptItemsQueryOptions } from '@/features/inventory-receipts/api/options/finished-goods-receipt-items.options';
import { postFinishedGoodsReceipt } from '@/features/inventory-receipts/api/server-functions/post-finished-goods-receipt.api';
import { decimalFormatter } from '@/lib/currency';
import type {
  InventoryReceiptDetail,
  InventoryReceiptItem,
} from '@/lib/types/inventory-receipt.type';
import { roundDecimal } from '@/lib/utils';

type PostFinishedGoodsReceiptDialogProps = {
  inventoryReceipt: InventoryReceiptDetail;
  onClose: () => void;
  onPosted: () => Promise<unknown>;
};

type CountedLine = {
  actualQuantity: number | undefined;
  note: string;
};

// Dòng kho đã sửa: nhớ SL trên phiếu để chấm lỗi được cả khi dòng đang nằm ở trang khác.
type EditedLine = CountedLine & { orderedQuantity: number };

const LINES_PER_PAGE = 10;

// Rounded to the quantity column's scale so the subtraction carries no float noise.
function getShortageQuantity(
  orderedQuantity: number,
  actualQuantity: number | undefined,
): number {
  if (actualQuantity === undefined) return 0;

  return roundDecimal(orderedQuantity - actualQuantity);
}

// Dòng nào sai thì trả câu báo lỗi ngắn, dòng hợp lệ trả null.
function resolveCountedLineError(
  orderedQuantity: number,
  countedLine: CountedLine,
): string | null {
  const { actualQuantity, note } = countedLine;
  if (actualQuantity === undefined || actualQuantity <= 0) {
    return 'Nhập số lượng thực đếm lớn hơn 0 (không nhận được gì thì hủy phiếu).';
  }
  if (actualQuantity > orderedQuantity) {
    return 'Không được lớn hơn số lượng trên phiếu.';
  }
  if (actualQuantity < orderedQuantity && note.trim() === '') {
    return 'Thiếu so với phiếu — ghi lý do thiếu.';
  }

  return null;
}

type ReceivedQuantityRowProps = {
  receiptItem: InventoryReceiptItem;
  countedLine: CountedLine;
  lineError: string | null;
  disabled: boolean;
  onChange: (patch: Partial<CountedLine>) => void;
};

// Một dòng thành phẩm: SL trên phiếu cạnh ô thực đếm; ô lý do chỉ mở khi đếm thiếu.
function ReceivedQuantityRow({
  receiptItem,
  countedLine,
  lineError,
  disabled,
  onChange,
}: ReceivedQuantityRowProps) {
  const shortageQuantity = getShortageQuantity(
    receiptItem.quantity,
    countedLine.actualQuantity,
  );
  const isShort = shortageQuantity > 0;

  return (
    <TableRow className="h-14 bg-card hover:bg-muted/25">
      <TableCell>
        <div className="space-y-0.5">
          <p className="font-medium text-foreground">{receiptItem.item.name}</p>
          <p className="font-mono text-xs text-muted-foreground">
            {receiptItem.item.code}
          </p>
        </div>
      </TableCell>
      <TableCell>
        <StockQualityBadge status={receiptItem.qualityStatus} />
      </TableCell>
      <TableCell className="text-right tabular-nums">
        <span className="font-medium text-foreground">
          {decimalFormatter.format(receiptItem.quantity)}
        </span>{' '}
        <span className="text-xs text-muted-foreground">
          {receiptItem.unit.name}
        </span>
      </TableCell>
      <TableCell>
        <div className="flex items-center justify-end gap-2">
          <NumericFormat
            customInput={Input}
            className="h-8 w-28 text-right text-sm tabular-nums"
            value={countedLine.actualQuantity ?? ''}
            thousandSeparator="."
            decimalSeparator=","
            decimalScale={4}
            allowNegative={false}
            isAllowed={({ floatValue }) =>
              floatValue === undefined || floatValue <= receiptItem.quantity
            }
            disabled={disabled}
            aria-label={`Thực đếm — ${receiptItem.item.name}`}
            aria-invalid={countedLine.actualQuantity === undefined}
            onValueChange={({ floatValue }) =>
              onChange({ actualQuantity: floatValue })
            }
          />
          <span className="text-xs text-muted-foreground">
            {receiptItem.unit.name}
          </span>
        </div>
      </TableCell>
      <TableCell className="text-right">
        {isShort ? (
          <Badge variant="warning">
            {decimalFormatter.format(shortageQuantity)}
          </Badge>
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
      </TableCell>
      <TableCell>
        <Input
          className="h-8 text-sm"
          value={countedLine.note}
          maxLength={500}
          disabled={disabled || !isShort}
          placeholder={isShort ? 'Lý do thiếu (bắt buộc)' : ''}
          aria-label={`Lý do thiếu — ${receiptItem.item.name}`}
          aria-invalid={isShort && countedLine.note.trim() === ''}
          onChange={(event) => onChange({ note: event.target.value })}
        />
        {lineError && (
          <p role="alert" className="mt-1 text-xs text-destructive">
            {lineError}
          </p>
        )}
      </TableCell>
    </TableRow>
  );
}

// Hộp thoại "Xác nhận nhập kho" của phiếu thành phẩm từ OQC: kho nhập SL thực đếm từng dòng (mặc
// định bằng SL trên phiếu). Các dòng tải theo trang từ API; chỉ dòng kho sửa mới được gửi lên. Thiếu
// thì bắt buộc ghi lý do và BE tự lập NCR cho phần thiếu.
export function PostFinishedGoodsReceiptDialog({
  inventoryReceipt,
  onClose,
  onPosted,
}: PostFinishedGoodsReceiptDialogProps) {
  const postFinishedGoodsReceiptFn = useServerFn(postFinishedGoodsReceipt);
  const [page, setPage] = useState(1);
  const [editedLineByItemId, setEditedLineByItemId] = useState(
    () => new Map<string, EditedLine>(),
  );

  const receiptItemsQuery = useQuery({
    ...finishedGoodsReceiptItemsQueryOptions({
      receiptId: inventoryReceipt.id,
      page,
      limit: LINES_PER_PAGE,
    }),
    placeholderData: keepPreviousData,
  });

  const { mutate: confirmReceipt, isPending } = useMutation({
    mutationFn: () =>
      postFinishedGoodsReceiptFn({
        data: {
          receiptId: inventoryReceipt.id,
          lines: [...editedLineByItemId].map(([receiptItemId, editedLine]) => ({
            receiptItemId,
            actualQuantity: editedLine.actualQuantity ?? 0,
            note: editedLine.note,
          })),
        },
      }),
    onSuccess: async () => {
      await onPosted();
      onClose();
    },
    onError: (error) => toast.error(error.message),
  });

  const editedLines = [...editedLineByItemId.values()];
  const invalidLineCount = editedLines.filter((editedLine) =>
    resolveCountedLineError(editedLine.orderedQuantity, editedLine),
  ).length;
  const totalShortageQuantity = editedLines.reduce(
    (total, editedLine) =>
      total +
      getShortageQuantity(
        editedLine.orderedQuantity,
        editedLine.actualQuantity,
      ),
    0,
  );
  const totalRecords = receiptItemsQuery.data?.pagination.totalRecords ?? 0;

  const updateCountedLine = (
    receiptItem: InventoryReceiptItem,
    patch: Partial<CountedLine>,
  ) =>
    setEditedLineByItemId((current) => {
      const editedLine: EditedLine = current.get(receiptItem.id) ?? {
        orderedQuantity: receiptItem.quantity,
        actualQuantity: receiptItem.quantity,
        note: '',
      };

      return new Map(current).set(receiptItem.id, { ...editedLine, ...patch });
    });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-6xl">
        <DialogHeader>
          <DialogTitle>Xác nhận nhập kho thành phẩm</DialogTitle>
          <DialogDescription>
            Phiếu{' '}
            <span className="font-mono font-medium text-foreground">
              {inventoryReceipt.code}
            </span>
            : nhập số lượng thực đếm cho từng dòng. Mặc định bằng số lượng trên
            phiếu (OQC đạt), không được vượt quá.
          </DialogDescription>
        </DialogHeader>

        {receiptItemsQuery.isError && (
          <p role="alert" className="text-sm text-destructive">
            {receiptItemsQuery.error.message}
          </p>
        )}
        {receiptItemsQuery.isPending && (
          <p className="text-sm text-muted-foreground">Đang tải các dòng…</p>
        )}

        {receiptItemsQuery.data && (
          <div className="max-h-[55vh] overflow-auto rounded-lg border">
            <Table>
              <TableHeader className="[&>tr]:h-12 [&>tr]:hover:bg-muted/45">
                <TableRow>
                  <TableHead className="min-w-44">Thành phẩm</TableHead>
                  <TableHead className="min-w-16">Ngăn</TableHead>
                  <TableHead className="min-w-28 text-right">
                    SL trên phiếu
                  </TableHead>
                  <TableHead className="min-w-44 text-right">
                    SL thực đếm
                  </TableHead>
                  <TableHead className="min-w-24 text-right">Thiếu</TableHead>
                  <TableHead className="min-w-64">Lý do thiếu</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {receiptItemsQuery.data.data.map((receiptItem) => {
                  const editedLine = editedLineByItemId.get(receiptItem.id);
                  const countedLine: CountedLine = editedLine ?? {
                    actualQuantity: receiptItem.quantity,
                    note: '',
                  };

                  return (
                    <ReceivedQuantityRow
                      key={receiptItem.id}
                      receiptItem={receiptItem}
                      countedLine={countedLine}
                      lineError={resolveCountedLineError(
                        receiptItem.quantity,
                        countedLine,
                      )}
                      disabled={isPending}
                      onChange={(patch) =>
                        updateCountedLine(receiptItem, patch)
                      }
                    />
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}

        {totalRecords > LINES_PER_PAGE && (
          <Pagination
            page={page}
            pageSize={LINES_PER_PAGE}
            total={totalRecords}
            onPageChange={setPage}
            disabled={isPending}
          />
        )}

        {invalidLineCount > 0 && (
          <p className="text-xs text-destructive">
            Còn {invalidLineCount} dòng chưa hợp lệ — kiểm tra các dòng báo lỗi
            (kể cả ở trang khác).
          </p>
        )}

        {totalShortageQuantity > 0 && (
          <p className="rounded-lg bg-warning-soft px-3 py-2 text-xs text-warning-ink">
            Tổng thiếu {decimalFormatter.format(totalShortageQuantity)} — hệ
            thống tự lập NCR cho số thiếu để Giám đốc duyệt và làm lại.
          </p>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isPending}
          >
            Đóng
          </Button>
          <Button
            type="button"
            onClick={() => confirmReceipt()}
            disabled={
              isPending || receiptItemsQuery.isError || invalidLineCount > 0
            }
          >
            {isPending ? 'Đang xử lý…' : 'Xác nhận nhập kho'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
