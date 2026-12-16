import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
import { History } from 'lucide-react';
import { useState } from 'react';
import type { PageSize } from '@/components/shared/composites/Pagination';
import { Pagination } from '@/components/shared/composites/Pagination';
import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
import { Spinner } from '@/components/ui/spinner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { paymentRequestLogsQueryOptions } from '@/features/payment-requests/api/options/payment-request-logs.options';
import { vnZone } from '@/lib/time';
import { paymentRequestLogActionLabels } from '@/lib/types/payment-request.type';
import { cn } from '@/lib/utils';

type PaymentRequestLogsCardProps = {
  paymentRequestId: string;
};

const logColumnCount = 4;

// Sidebar card — "Lịch sử thay đổi". Tự sở hữu query + phân trang cục bộ (useState, không qua
// route search param — route này chưa dùng page/limit cho gì khác), cùng khuôn
// ProductionOrderLogsCard.tsx nhưng tự gọi query bên trong thay vì nhận qua props (chỉ 1 nơi
// dùng component này). `content` đã là câu tiếng Việt dựng sẵn ở backend — không tự suy diễn ở
// đây.
export function PaymentRequestLogsCard({
  paymentRequestId,
}: PaymentRequestLogsCardProps) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSize>(10);
  const logsQuery = useQuery({
    ...paymentRequestLogsQueryOptions(paymentRequestId, page, pageSize),
    placeholderData: keepPreviousData,
  });

  const logs = logsQuery.data?.data ?? [];
  const pagination = logsQuery.data?.pagination;

  return (
    <section className="overflow-hidden rounded-lg bg-card shadow-card">
      <div className="flex items-center gap-2 border-b border-border/60 px-4 py-3.5 font-heading text-base font-medium tracking-tight text-foreground sm:px-5">
        <History className="size-4 text-muted-foreground" />
        Lịch sử thay đổi
      </div>

      <div
        className={cn(
          'overflow-x-auto transition-opacity',
          logsQuery.isFetching && 'pointer-events-none opacity-50',
        )}
      >
        <Table aria-label="Lịch sử thay đổi">
          <TableHeader className="[&>tr]:h-12 [&>tr]:hover:bg-muted/45">
            <TableRow>
              <TableHead>Thời gian</TableHead>
              <TableHead>Người thực hiện</TableHead>
              <TableHead>Hành động</TableHead>
              <TableHead>Nội dung</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={logColumnCount}>
                  {logsQuery.isPending ? (
                    <div className="flex h-40 items-center justify-center">
                      <Spinner className="mx-auto size-6 text-muted-foreground" />
                    </div>
                  ) : logsQuery.isError ? (
                    <div className="flex h-40 items-center justify-center text-center text-xs text-muted-foreground">
                      {logsQuery.error.message}
                    </div>
                  ) : (
                    <TableEmpty
                      colSpan={logColumnCount}
                      title="Chưa có dữ liệu lịch sử."
                    />
                  )}
                </TableCell>
              </TableRow>
            ) : (
              logs.map((log) => (
                <TableRow
                  key={log.id}
                  className="h-14 bg-card hover:bg-muted/25"
                >
                  <TableCell className="whitespace-nowrap tabular-nums">
                    {format(
                      parseISO(log.createdAt, { in: vnZone }),
                      'dd/MM/yyyy HH:mm',
                    )}
                  </TableCell>
                  <TableCell>
                    {log.performerBy?.fullName ?? 'Hệ thống'}
                  </TableCell>
                  <TableCell>
                    {paymentRequestLogActionLabels[log.action]}
                  </TableCell>
                  <TableCell className="whitespace-normal">
                    {log.content}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {pagination && (
        <Pagination
          page={pagination.currentPage}
          pageSize={pagination.limit}
          total={pagination.totalRecords}
          onPageChange={setPage}
          onPageSizeChange={(nextPageSize) => {
            setPageSize(nextPageSize);
            setPage(1);
          }}
          disabled={logsQuery.isFetching}
          className="border-t border-border px-4 py-3 sm:px-5"
        />
      )}
    </section>
  );
}
