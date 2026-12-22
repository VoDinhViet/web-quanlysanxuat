import { ChartColumn } from 'lucide-react';

import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { decimalFormatter } from '@/lib/currency';
import type { NgSummary, NgSummaryGroupBy } from '@/lib/types/ng-summary.type';
import { ngSummaryGroupByLabels } from '@/lib/types/ng-summary.type';
import { cn } from '@/lib/utils';

type NgReportTableProps = {
  summary: NgSummary;
  groupBy: NgSummaryGroupBy;
  isPending: boolean;
};

export function NgReportTable({
  summary,
  groupBy,
  isPending,
}: NgReportTableProps) {
  const { groups, totals } = summary;

  return (
    <div
      className={cn(
        'min-w-0 flex-1 px-4 pb-4 transition-opacity lg:px-5',
        isPending && 'pointer-events-none opacity-50',
      )}
    >
      {groups.length === 0 ? (
        <TableEmpty
          icon={ChartColumn}
          title="Không có hàng NG trong khoảng đã chọn"
          description="NG công đoạn và NG của lô OQC kiểm lần đầu sẽ hiển thị tại đây."
        />
      ) : (
        <div className="overflow-x-auto rounded-lg bg-card shadow-card">
          <Table aria-label="Báo cáo hàng NG">
            <TableHeader className="[&>tr]:h-12 [&>tr]:hover:bg-muted/45">
              <TableRow>
                <TableHead>{ngSummaryGroupByLabels[groupBy]}</TableHead>
                <TableHead className="text-right">NG công đoạn</TableHead>
                <TableHead className="text-right">NG OQC</TableHead>
                <TableHead className="text-right">Tổng NG</TableHead>
                <TableHead className="text-right">Đã chuyển NCR</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {groups.map((group) => (
                <TableRow key={group.key}>
                  <TableCell className="font-medium">{group.label}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {decimalFormatter.format(group.operationNgQty)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {decimalFormatter.format(group.oqcNgQty)}
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {decimalFormatter.format(group.totalNgQty)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-muted-foreground">
                    {decimalFormatter.format(group.ncrNgQty)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell className="font-semibold">Tổng</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">
                  {decimalFormatter.format(totals.operationNgQty)}
                </TableCell>
                <TableCell className="text-right font-semibold tabular-nums">
                  {decimalFormatter.format(totals.oqcNgQty)}
                </TableCell>
                <TableCell className="text-right font-semibold tabular-nums">
                  {decimalFormatter.format(totals.totalNgQty)}
                </TableCell>
                <TableCell className="text-right font-semibold tabular-nums text-muted-foreground">
                  {decimalFormatter.format(totals.ncrNgQty)}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </div>
      )}

      <p className="mt-3 text-xs text-muted-foreground">
        Tổng NG = NG công đoạn + NG của lô OQC kiểm lần đầu. Cột NCR chỉ để đối
        chiếu, không cộng vào tổng.
      </p>
    </div>
  );
}
