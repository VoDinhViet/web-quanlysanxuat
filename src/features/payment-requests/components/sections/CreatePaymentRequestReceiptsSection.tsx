import { Magnifer } from '@solar-icons/react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
import { useState } from 'react';
import { useDebounceValue } from 'usehooks-ts';

import type { PageSize } from '@/components/shared/composites/Pagination';
import { Pagination } from '@/components/shared/composites/Pagination';
import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { billableReceiptsQueryOptions } from '@/features/payment-requests/api/options';
import { PaymentRequestMoreLinks } from '@/features/payment-requests/components/composites/PaymentRequestMoreLinks';
import { currencySymbols, decimalFormatter } from '@/lib/currency';
import { vnZone } from '@/lib/time';
import type { BillableReceipt } from '@/lib/types/payment-request.type';
import { cn } from '@/lib/utils';

type CreatePaymentRequestReceiptsSectionProps = {
  // Set once a receipt is ticked: one request pays one supplier.
  lockedSupplierId: string | undefined;
  selectedReceiptIds: string[];
  onToggle: (receipt: BillableReceipt, checked: boolean) => void;
};

export function CreatePaymentRequestReceiptsSection({
  lockedSupplierId,
  selectedReceiptIds,
  onToggle,
}: CreatePaymentRequestReceiptsSectionProps) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSize>(10);
  const [q, setQ] = useState('');
  const [debouncedQ] = useDebounceValue(q, 300);

  const billableReceipts = useQuery({
    ...billableReceiptsQueryOptions({
      page,
      limit: pageSize,
      q: debouncedQ.trim() || undefined,
    }),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="px-4 py-5 sm:px-5">
      <h2 className="font-heading text-base font-medium text-foreground">
        ① Chọn phiếu nhập cần thanh toán
      </h2>
      <p className="text-sm text-muted-foreground">
        Chỉ hiện phiếu nhập đã ghi sổ còn hàng chưa đề nghị. Có thể chọn nhiều
        phiếu của cùng một nhà cung cấp.
      </p>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full max-w-sm space-y-1.5">
          <Label
            htmlFor="billable-receipt-search"
            className="text-xs font-medium text-muted-foreground"
          >
            Tìm kiếm
          </Label>
          <div className="relative">
            <Input
              id="billable-receipt-search"
              className="pr-9 text-xs placeholder:text-muted-foreground/75"
              placeholder="Mã phiếu nhập, mã PO, nhà cung cấp..."
              value={q}
              onChange={(event) => {
                setQ(event.target.value);
                setPage(1);
              }}
            />
            <Magnifer className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Đã chọn{' '}
          <span className="font-medium text-foreground tabular-nums">
            {selectedReceiptIds.length}
          </span>{' '}
          phiếu
        </p>
      </div>

      <div className="mt-4">
        {billableReceipts.isPending && <TableQueryLoading rows={5} />}
        {billableReceipts.isError && (
          <TableQueryError
            error={billableReceipts.error.message}
            onRetry={() => void billableReceipts.refetch()}
          />
        )}
        {billableReceipts.data && (
          <>
            <div className="overflow-hidden rounded-md border border-border/50 bg-card">
              <Table aria-label="Phiếu nhập còn hàng chưa đề nghị thanh toán">
                <TableHeader className="[&>tr]:h-12 [&>tr]:hover:bg-muted/45">
                  <TableRow>
                    <TableHead className="w-10">
                      <span className="sr-only">Chọn phiếu nhập</span>
                    </TableHead>
                    <TableHead className="min-w-32">Mã phiếu nhập</TableHead>
                    <TableHead className="min-w-40">Nhà cung cấp</TableHead>
                    <TableHead className="min-w-28">PO</TableHead>
                    <TableHead className="min-w-28 text-center">
                      Ngày ghi sổ
                    </TableHead>
                    <TableHead className="text-right">Số dòng</TableHead>
                    <TableHead className="min-w-32 text-right">
                      Chưa đề nghị
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {billableReceipts.data.data.map((receipt) => {
                    const isSelected = selectedReceiptIds.includes(receipt.id);
                    const isOtherSupplier =
                      lockedSupplierId !== undefined &&
                      receipt.supplier.id !== lockedSupplierId;

                    return (
                      <TableRow
                        key={receipt.id}
                        className={cn(
                          'h-14 bg-card hover:bg-muted/25',
                          isSelected && 'bg-primary/5 hover:bg-primary/5',
                          isOtherSupplier && 'opacity-50',
                        )}
                      >
                        <TableCell>
                          <Checkbox
                            checked={isSelected}
                            disabled={isOtherSupplier}
                            onCheckedChange={(checked) =>
                              onToggle(receipt, checked)
                            }
                            aria-label={`Chọn phiếu ${receipt.code}`}
                            title={
                              isOtherSupplier
                                ? 'Một yêu cầu chỉ gồm phiếu của cùng nhà cung cấp'
                                : undefined
                            }
                          />
                        </TableCell>
                        <TableCell className="font-mono font-medium text-primary">
                          {receipt.code}
                        </TableCell>
                        <TableCell className="whitespace-normal">
                          {receipt.supplier.name}
                        </TableCell>
                        <TableCell>
                          <PaymentRequestMoreLinks
                            links={receipt.purchaseOrders.map(
                              (purchaseOrder) => (
                                <span
                                  key={purchaseOrder.id}
                                  className="font-mono text-xs"
                                >
                                  {purchaseOrder.code}
                                </span>
                              ),
                            )}
                          />
                        </TableCell>
                        <TableCell className="text-center">
                          {format(
                            parseISO(receipt.postedAt, { in: vnZone }),
                            'dd/MM/yyyy',
                          )}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {receipt.lineCount}
                        </TableCell>
                        <TableCell className="text-right font-medium text-foreground tabular-nums">
                          {receipt.amounts.map(({ currency, amount }) => (
                            <p key={currency}>
                              {decimalFormatter.format(amount)}{' '}
                              {currencySymbols[currency]}
                            </p>
                          ))}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              {billableReceipts.data.data.length === 0 && (
                <TableEmpty
                  title={
                    debouncedQ.trim()
                      ? 'Không tìm thấy phiếu nhập phù hợp'
                      : 'Không còn phiếu nhập nào chờ đề nghị'
                  }
                  description={
                    debouncedQ.trim() ? 'Thử tìm với từ khóa khác.' : undefined
                  }
                />
              )}
            </div>
            <Pagination
              page={billableReceipts.data.pagination.currentPage}
              pageSize={billableReceipts.data.pagination.limit}
              total={billableReceipts.data.pagination.totalRecords}
              onPageChange={setPage}
              onPageSizeChange={(nextPageSize) => {
                setPageSize(nextPageSize);
                setPage(1);
              }}
              className="mt-3"
            />
          </>
        )}
      </div>
    </div>
  );
}
