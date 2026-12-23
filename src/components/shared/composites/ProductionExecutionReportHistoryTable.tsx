import { format, parseISO } from 'date-fns';
import { History } from 'lucide-react';
import { useState } from 'react';
import type { PageSize } from '@/components/shared/composites/Pagination';
import { Pagination } from '@/components/shared/composites/Pagination';
import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import { ImageLightbox } from '@/components/ui/image-lightbox';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { decimalFormatter } from '@/lib/currency';
import { resolveFileUrl, resolveThumbnailUrl } from '@/lib/file-url';
import { vnZone } from '@/lib/time';
import type { Pagination as PaginationMeta } from '@/lib/types/pagination.type';
import type { ProductionExecutionReport } from '@/lib/types/production-job.type';

type ProductionExecutionReportHistoryTableProps = {
  reports: ProductionExecutionReport[];
  pagination?: PaginationMeta;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: PageSize) => void;
  isPending: boolean;
  isError: boolean;
  error?: string;
  onRetry?: () => void;
};

export function ProductionExecutionReportHistoryTable({
  reports,
  pagination,
  onPageChange,
  onPageSizeChange,
  isPending,
  isError,
  error,
  onRetry,
}: ProductionExecutionReportHistoryTableProps) {
  const [activeImage, setActiveImage] = useState<{
    src: string;
    alt: string;
  } | null>(null);

  if (isPending) {
    return <TableQueryLoading rows={5} />;
  }

  if (isError) {
    return (
      <TableQueryError
        error={error ?? 'Không thể tải lịch sử báo cáo.'}
        onRetry={onRetry}
      />
    );
  }

  return (
    <div className="flex flex-col gap-3.5">
      {reports.length === 0 ? (
        <TableEmpty
          icon={History}
          title="Chưa có báo cáo nào"
          description="Chi tiết này chưa có lần báo cáo sản lượng nào ở công đoạn này."
        />
      ) : (
        <div className="overflow-x-auto rounded-md border border-border/50 bg-card">
          <Table aria-label="Lịch sử báo cáo sản lượng">
            <TableHeader className="[&>tr]:h-11 [&>tr]:hover:bg-muted/45">
              <TableRow>
                <TableHead className="min-w-36 text-xs">Thời gian</TableHead>
                <TableHead className="min-w-36 text-xs">
                  Người báo cáo
                </TableHead>
                <TableHead className="min-w-28 text-center text-xs">
                  SL Đạt
                </TableHead>
                <TableHead className="min-w-28 text-center text-xs">
                  SL Không đạt
                </TableHead>
                <TableHead className="min-w-48 text-xs">Ghi chú</TableHead>
                <TableHead className="min-w-32 text-center text-xs">
                  Ảnh minh chứng
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-border/40">
              {reports.map((report) => {
                const formattedCreatedAt = report.createdAt
                  ? format(
                      parseISO(report.createdAt, { in: vnZone }),
                      'dd/MM/yyyy HH:mm',
                    )
                  : '—';

                return (
                  <TableRow
                    key={report.id}
                    className="h-14 transition-colors hover:bg-muted/25"
                  >
                    <TableCell className="py-2.5">
                      <span className="text-xs font-medium text-foreground">
                        {formattedCreatedAt}
                      </span>
                    </TableCell>

                    <TableCell className="py-2.5">
                      {report.creator ? (
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate text-xs font-medium text-foreground">
                            {report.creator.fullName}
                          </span>
                          <span className="font-mono text-xs text-muted-foreground">
                            {report.creator.code}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          Hệ thống
                        </span>
                      )}
                    </TableCell>

                    <TableCell className="py-2.5 text-center">
                      <span className="inline-flex items-center justify-center rounded-md bg-emerald-50 px-2 py-1 font-mono text-xs font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                        +
                        {decimalFormatter.format(report.completedQuantityDelta)}{' '}
                        pcs
                      </span>
                    </TableCell>

                    <TableCell className="py-2.5 text-center">
                      {report.rejectedQuantityDelta > 0 ? (
                        <span className="inline-flex items-center justify-center rounded-md bg-rose-50 px-2 py-1 font-mono text-xs font-medium text-rose-700 dark:bg-rose-500/10 dark:text-rose-400">
                          +
                          {decimalFormatter.format(
                            report.rejectedQuantityDelta,
                          )}{' '}
                          pcs
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>

                    <TableCell className="py-2.5">
                      {report.note ? (
                        <p className="line-clamp-2 text-xs text-foreground/85">
                          {report.note}
                        </p>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>

                    <TableCell className="py-2.5 text-center">
                      {report.files.length > 0 ? (
                        <div className="flex flex-wrap items-center justify-center gap-1.5">
                          {report.files.map((file, idx) => {
                            const fileUrl = resolveFileUrl(file.url);
                            return (
                              <button
                                key={file.id}
                                type="button"
                                className="group relative size-9 overflow-hidden rounded-md border border-border/70 bg-muted/30 transition-transform hover:scale-105"
                                onClick={() =>
                                  setActiveImage({
                                    src: fileUrl,
                                    alt:
                                      file.originalName ||
                                      `Ảnh minh chứng ${idx + 1}`,
                                  })
                                }
                                title={
                                  file.originalName || 'Bấm để xem ảnh lớn'
                                }
                              >
                                <img
                                  src={resolveThumbnailUrl(file)}
                                  alt={file.originalName || 'Minh chứng'}
                                  className="size-full object-cover"
                                  loading="lazy"
                                />
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {pagination ? (
        <Pagination
          page={pagination.currentPage}
          pageSize={pagination.limit}
          total={pagination.totalRecords}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      ) : null}

      {activeImage && (
        <ImageLightbox
          src={activeImage.src}
          alt={activeImage.alt}
          open={!!activeImage}
          onOpenChange={(open) => {
            if (!open) setActiveImage(null);
          }}
        />
      )}
    </div>
  );
}
