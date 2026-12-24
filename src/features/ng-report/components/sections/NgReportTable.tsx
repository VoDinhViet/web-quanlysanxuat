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
import { cn, formatPercent } from '@/lib/utils';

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
        <div className="overflow-x-auto rounded-md border border-border/50 bg-card">
          <Table aria-label="Báo cáo hàng NG">
            <TableHeader className="[&>tr]:h-12 [&>tr]:hover:bg-muted/45">
              <TableRow>
                <TableHead className="w-16 text-center">STT</TableHead>
                <TableHead>{ngSummaryGroupByLabels[groupBy]}</TableHead>
                <TableHead className="text-right">NG công đoạn</TableHead>
                <TableHead className="text-right">NG OQC</TableHead>
                <TableHead className="text-right">Tổng NG</TableHead>
                <TableHead className="w-56">Tỉ trọng</TableHead>
                <TableHead className="text-right">Đã chuyển NCR</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {groups.map((group, index) => (
                <TableRow key={group.key} className="h-14 hover:bg-muted/25">
                  <TableCell className="text-center text-muted-foreground tabular-nums">
                    {index + 1}
                  </TableCell>
                  <TableCell className="font-medium">{group.label}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {decimalFormatter.format(group.operationNgQty)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {decimalFormatter.format(group.oqcNgQty)}
                  </TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">
                    {decimalFormatter.format(group.totalNgQty)}
                  </TableCell>
                  <TableCell>
                    <NgShareBar
                      quantity={group.totalNgQty}
                      total={totals.totalNgQty}
                    />
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-muted-foreground">
                    {decimalFormatter.format(group.ncrNgQty)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow className="h-12">
                <TableCell colSpan={2} className="font-semibold">
                  Tổng
                </TableCell>
                <TableCell className="text-right font-semibold tabular-nums">
                  {decimalFormatter.format(totals.operationNgQty)}
                </TableCell>
                <TableCell className="text-right font-semibold tabular-nums">
                  {decimalFormatter.format(totals.oqcNgQty)}
                </TableCell>
                <TableCell className="text-right font-semibold tabular-nums">
                  {decimalFormatter.format(totals.totalNgQty)}
                </TableCell>
                <TableCell />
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

type NgShareBarProps = {
  quantity: number;
  total: number;
};

function NgShareBar({ quantity, total }: NgShareBarProps) {
  const share = formatPercent(quantity, total);
  const width = total === 0 ? 0 : (quantity / total) * 100;

  return (
    <div className="flex items-center gap-2">
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary"
          style={{ width: `${width}%` }}
        />
      </div>
      <span className="w-12 text-right text-xs text-muted-foreground tabular-nums">
        {share}
      </span>
    </div>
  );
}
