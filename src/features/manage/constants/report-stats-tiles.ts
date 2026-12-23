import {
  Box,
  Buildings2,
  ClockCircle,
  Delivery,
  Magnifer,
} from '@solar-icons/react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { decimalFormatter } from '@/lib/currency';
import type { StatCard, TrendDirection } from '@/lib/types/manage.type';
import type { ReportStats } from '@/lib/types/report.type';

function formatTrend(
  diff: number | null,
  period: string,
  formatMagnitude: (absValue: number) => string,
): StatCard['trend'] {
  if (diff === null) {
    return null;
  }

  if (diff === 0) {
    return { text: `Không đổi so với ${period}` };
  }

  return {
    direction: diff > 0 ? 'up' : 'down',
    text: `${formatMagnitude(Math.abs(diff))} so với ${period}`,
  };
}

function formatPercent(value: number): string {
  return `${decimalFormatter.format(value)}%`;
}

export function getTrendIcon(direction: TrendDirection | undefined) {
  if (direction === 'up') return ArrowUp;
  if (direction === 'down') return ArrowDown;
  return null;
}

export function buildReportStatsTiles(stats: ReportStats): StatCard[] {
  return [
    {
      label: 'SO đang chạy',
      value: stats.runningOrders,
      unit: 'đơn',
      icon: Delivery,
      iconClassName: 'bg-info-soft text-info-ink',
      trend: formatTrend(
        stats.runningOrdersTrendPercent,
        'tuần trước',
        formatPercent,
      ),
    },
    {
      label: 'SO trễ hạn',
      value: stats.orderDueDate,
      unit: 'đơn',
      icon: ClockCircle,
      iconClassName: 'bg-destructive/15 text-destructive',
      trend: formatTrend(
        stats.orderDueDateTrendCount,
        'hôm qua',
        decimalFormatter.format,
      ),
    },
    {
      label: 'SO sắp giao',
      value: stats.upcomingDueOrders,
      unit: 'đơn',
      icon: Box,
      iconClassName: 'bg-warning-soft text-warning-ink',
      trend:
        stats.upcomingDueWindowDays === null
          ? null
          : { text: `Trong ${stats.upcomingDueWindowDays} ngày tới` },
    },
    {
      label: 'Job đang sản xuất',
      value: stats.runningJobs,
      unit: 'job',
      icon: Buildings2,
      iconClassName: 'bg-success/15 text-success',
      trend: formatTrend(
        stats.runningJobsTrendCount,
        'hôm qua',
        decimalFormatter.format,
      ),
    },
    {
      label: 'Yêu cầu QC',
      value: stats.jobsWaitingQc,
      unit: 'job',
      icon: Magnifer,
      iconClassName: 'bg-violet-soft text-violet-ink',
      trend: formatTrend(
        stats.jobsWaitingQcTrendCount,
        'hôm qua',
        decimalFormatter.format,
      ),
    },
  ];
}
