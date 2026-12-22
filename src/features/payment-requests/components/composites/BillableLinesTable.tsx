import { format, parseISO } from 'date-fns';
import { ArrowDownToLine, PackageSearch } from 'lucide-react';
import { Fragment, useState } from 'react';

import {
  type PageSize,
  Pagination,
} from '@/components/shared/composites/Pagination';
import { NumericCellInput } from '@/components/shared/primitives/NumericCellInput';
import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { BilledQuantityByReceiptItemId } from '@/features/payment-requests/constants/billable-preview';
import {
  isCreditLine,
  previewLineAmount,
} from '@/features/payment-requests/constants/billable-preview';
import {
  currencySymbols,
  decimalFormatter,
  moneyDecimals,
} from '@/lib/currency';
import { vnZone } from '@/lib/time';
import type { Currency } from '@/lib/types/order.type';
import type { BillableLine } from '@/lib/types/payment-request.type';
import { cn, roundDecimal } from '@/lib/utils';

type BillableLinesTableProps = {
  lines: BillableLine[];
  quantityByReceiptItemId: BilledQuantityByReceiptItemId;
  onQuantitiesChange: (next: BilledQuantityByReceiptItemId) => void;
  // One request holds one currency: lines of any other one cannot be ticked.
  currency: Currency | undefined;
  disabled?: boolean;
};

export function BillableLinesTable({
  lines,
  quantityByReceiptItemId,
  onQuantitiesChange,
  currency,
  disabled,
}: BillableLinesTableProps) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSize>(10);

  if (lines.length === 0) {
    return (
      <TableEmpty
        icon={PackageSearch}
        title="Không còn dòng nào để đề nghị"
        description="Mọi dòng phiếu nhập đã ghi sổ đều đã được đề nghị thanh toán."
      />
    );
  }

  // Lines may shrink after a refetch, leaving the current page past the end.
  const currentPage = Math.min(page, Math.ceil(lines.length / pageSize));
  const pageLines = lines.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const linesByReceiptId = new Map<string, BillableLine[]>();
  for (const line of pageLines) {
    const receiptLines = linesByReceiptId.get(line.inventoryReceiptId) ?? [];
    linesByReceiptId.set(line.inventoryReceiptId, [...receiptLines, line]);
  }

  // Ticking all with nothing chosen yet takes the currency of the first payable line.
  const payableLines = lines.filter((line) => !isCreditLine(line));
  const tickableCurrency = currency ?? payableLines[0]?.currency;
  const tickableLines = payableLines.filter(
    (line) => line.currency === tickableCurrency,
  );
  const isTicked = (line: BillableLine) =>
    quantityByReceiptItemId[line.inventoryReceiptItemId] !== undefined;

  // Keeps the quantity already typed on lines that stay ticked.
  const setTicked = (changedLines: BillableLine[], ticked: boolean) => {
    const next = { ...quantityByReceiptItemId };
    for (const line of changedLines) {
      if (ticked) next[line.inventoryReceiptItemId] ??= line.unbilledQuantity;
      else next[line.inventoryReceiptItemId] = undefined;
    }
    onQuantitiesChange(next);
  };

  return (
    <div>
      <div className="overflow-hidden rounded-md border border-border/50 bg-card">
        <Table aria-label="Dòng phiếu nhập chưa đề nghị thanh toán">
          <TableHeader className="[&>tr]:h-12 [&>tr]:hover:bg-muted/45">
            <TableRow>
              <TableHead className="w-20 px-4">
                <LinesCheckbox
                  label="Chọn tất cả"
                  lines={tickableLines}
                  isTicked={isTicked}
                  disabled={disabled}
                  onTickedChange={setTicked}
                />
              </TableHead>
              <TableHead className="min-w-40 text-xs">
                Vật tư / Hàng hóa
              </TableHead>
              <TableHead className="w-48 px-2 text-right text-xs">
                SL đợt này
              </TableHead>
              <TableHead className="px-2 text-right text-xs">Đơn giá</TableHead>
              <TableHead className="px-4 text-right text-xs">
                Tiền gồm thuế
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...linesByReceiptId].map(([receiptId, receiptLines]) => (
              <Fragment key={receiptId}>
                <ReceiptGroupHeader
                  receiptLines={lines.filter(
                    (line) => line.inventoryReceiptId === receiptId,
                  )}
                  tickableLines={tickableLines.filter(
                    (line) => line.inventoryReceiptId === receiptId,
                  )}
                  quantityByReceiptItemId={quantityByReceiptItemId}
                  isTicked={isTicked}
                  onTickedChange={setTicked}
                  disabled={disabled}
                />
                {receiptLines.map((line) => {
                  const isCredit = isCreditLine(line);
                  const isOtherCurrency =
                    currency !== undefined && line.currency !== currency;
                  const isCounted = isCredit
                    ? line.currency === currency
                    : isTicked(line);
                  const quantity =
                    quantityByReceiptItemId[line.inventoryReceiptItemId] ??
                    line.unbilledQuantity;
                  const symbol = currencySymbols[line.currency];

                  return (
                    <TableRow
                      key={line.inventoryReceiptItemId}
                      className={cn(
                        'h-14 bg-card hover:bg-muted/25',
                        !isCounted && 'text-muted-foreground',
                      )}
                    >
                      <TableCell className="pl-12">
                        {!isCredit && (
                          <Checkbox
                            aria-label={`Chọn ${line.supplyName} của phiếu ${line.receiptCode}`}
                            checked={isTicked(line)}
                            disabled={disabled || isOtherCurrency}
                            onCheckedChange={(checked) =>
                              setTicked([line], checked)
                            }
                          />
                        )}
                      </TableCell>
                      <TableCell className="py-2.5 text-xs whitespace-normal">
                        <p
                          className={cn(
                            'font-medium',
                            isCounted && 'text-foreground',
                          )}
                        >
                          {line.supplyName}
                        </p>
                        <p className="font-mono text-muted-foreground">
                          {line.supplyCode} · {line.purchaseOrderCode}
                        </p>
                        {isCredit && isCounted && (
                          <p className="text-warning">
                            Hàng trả NCC, tự trừ vào yêu cầu này
                          </p>
                        )}
                        {isCredit && !isCounted && (
                          <p>Hàng trả NCC, trừ khi đề nghị bằng {symbol}</p>
                        )}
                        {!isCredit && isOtherCurrency && (
                          <p>Khác loại tiền, lập yêu cầu riêng</p>
                        )}
                      </TableCell>
                      <TableCell className="px-2 text-xs tabular-nums">
                        <div className="flex items-center justify-end gap-2 whitespace-nowrap">
                          {!isCredit && isTicked(line) && (
                            <NumericCellInput
                              aria-label={`SL đợt này của ${line.supplyName}`}
                              className="w-24 text-right"
                              value={quantity}
                              min={0.0001}
                              max={line.unbilledQuantity}
                              disabled={disabled}
                              onValueChange={(next) =>
                                onQuantitiesChange({
                                  ...quantityByReceiptItemId,
                                  [line.inventoryReceiptItemId]:
                                    next ?? line.unbilledQuantity,
                                })
                              }
                            />
                          )}
                          <span className="text-muted-foreground">
                            {!isCredit && '/ '}
                            {decimalFormatter.format(line.unbilledQuantity)}{' '}
                            {line.unit}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="px-2 text-right text-xs tabular-nums">
                        <p>
                          {decimalFormatter.format(line.unitPrice)} {symbol}
                        </p>
                        <p className="text-muted-foreground">
                          VAT {decimalFormatter.format(line.vatPercent)}%
                        </p>
                      </TableCell>
                      <TableCell
                        className={cn(
                          'px-4 text-right text-xs tabular-nums',
                          isCounted && 'font-medium text-foreground',
                        )}
                      >
                        {decimalFormatter.format(
                          previewLineAmount(line, quantity),
                        )}{' '}
                        {symbol}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </Fragment>
            ))}
          </TableBody>
        </Table>
      </div>
      <Pagination
        page={currentPage}
        pageSize={pageSize}
        total={lines.length}
        onPageChange={setPage}
        onPageSizeChange={(next) => {
          setPageSize(next);
          setPage(1);
        }}
        disabled={disabled}
        className="mt-3"
      />
    </div>
  );
}

type ReceiptGroupHeaderProps = {
  // Every line of the receipt, including the ones on other pages.
  receiptLines: BillableLine[];
  tickableLines: BillableLine[];
  quantityByReceiptItemId: BilledQuantityByReceiptItemId;
  isTicked: (line: BillableLine) => boolean;
  onTickedChange: (lines: BillableLine[], ticked: boolean) => void;
  disabled?: boolean;
};

function ReceiptGroupHeader({
  receiptLines,
  tickableLines,
  quantityByReceiptItemId,
  isTicked,
  onTickedChange,
  disabled,
}: ReceiptGroupHeaderProps) {
  const [{ receiptCode, postedAt }] = receiptLines;
  const tickedLines = tickableLines.filter(isTicked);
  const tickedAmount = tickedLines.reduce(
    (sum, line) =>
      sum +
      previewLineAmount(
        line,
        quantityByReceiptItemId[line.inventoryReceiptItemId] ??
          line.unbilledQuantity,
      ),
    0,
  );

  return (
    <TableRow className="h-12 bg-muted/60 hover:bg-muted/60">
      <TableCell className="px-4">
        <LinesCheckbox
          label={`Chọn cả phiếu ${receiptCode}`}
          lines={tickableLines}
          isTicked={isTicked}
          disabled={disabled}
          onTickedChange={onTickedChange}
        />
      </TableCell>
      <TableCell colSpan={3} className="text-xs whitespace-normal">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
          <span className="flex items-center gap-1.5 font-mono text-sm font-semibold text-foreground">
            <ArrowDownToLine className="size-3.5 text-muted-foreground" />
            {receiptCode}
          </span>
          {postedAt && (
            <span>
              Ghi sổ {format(parseISO(postedAt, { in: vnZone }), 'dd/MM/yyyy')}
            </span>
          )}
          {tickableLines.length > 0 && (
            <span>
              Đã chọn {tickedLines.length}/{tickableLines.length} dòng
            </span>
          )}
        </div>
      </TableCell>
      <TableCell className="px-4 text-right text-sm font-semibold text-foreground tabular-nums">
        {tickedLines.length > 0 &&
          `${decimalFormatter.format(roundDecimal(tickedAmount, moneyDecimals(tickedLines[0].currency)))} ${currencySymbols[tickedLines[0].currency]}`}
      </TableCell>
    </TableRow>
  );
}

type LinesCheckboxProps = {
  label: string;
  lines: BillableLine[];
  isTicked: (line: BillableLine) => boolean;
  onTickedChange: (lines: BillableLine[], ticked: boolean) => void;
  disabled?: boolean;
};

// Ticks a group of lines at once (one receipt, or the whole table).
function LinesCheckbox({
  label,
  lines,
  isTicked,
  onTickedChange,
  disabled,
}: LinesCheckboxProps) {
  const tickedCount = lines.filter(isTicked).length;
  const isAllTicked = lines.length > 0 && tickedCount === lines.length;

  return (
    <Checkbox
      aria-label={label}
      checked={isAllTicked}
      indeterminate={tickedCount > 0 && !isAllTicked}
      disabled={disabled || lines.length === 0}
      onCheckedChange={(checked) => onTickedChange(lines, checked)}
    />
  );
}
