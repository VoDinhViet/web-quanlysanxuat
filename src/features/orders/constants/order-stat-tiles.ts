import type { IconProps } from '@solar-icons/react';
import {
  BillList,
  CheckCircle,
  DangerTriangle,
  Delivery,
  Refresh,
  WalletMoney,
} from '@solar-icons/react';
import type { ComponentType } from 'react';
import { decimalFormatter } from '@/lib/currency';
import type { OrderStats } from '@/lib/types/order.type';

const percentFormatter = new Intl.NumberFormat('vi-VN', {
  maximumFractionDigits: 1,
});

function formatPercentValue(value: number): string {
  return `${percentFormatter.format(value)}%`;
}

export type OrderStatTrendDirection = 'up' | 'down';
export type OrderStatTrendTone = 'positive' | 'negative' | 'neutral';

export type OrderStatTrend = {
  text: string;
  direction: OrderStatTrendDirection | null;
  tone: OrderStatTrendTone;
};

type TrendResult = {
  text: string;
  direction: OrderStatTrendDirection | null;
};

function formatSignedTrend(
  diff: number | null,
  period: string,
  formatMagnitude: (absValue: number) => string,
): TrendResult | null {
  if (diff === null) {
    return null;
  }

  if (diff === 0) {
    return { text: `Không đổi so với ${period}`, direction: null };
  }

  return {
    text: `${formatMagnitude(Math.abs(diff))} so với ${period}`,
    direction: diff > 0 ? 'up' : 'down',
  };
}

function formatShareOfTotal(percent: number, suffix: string): TrendResult {
  return { text: `${formatPercentValue(percent)} ${suffix}`, direction: null };
}

export type OrderStatTile = {
  label: string;
  value: string;
  unit: string;
  trend: OrderStatTrend | null;
  icon: ComponentType<IconProps>;
  iconClassName: string;
  valueSizeClassName: string;
};

type OrderStatTileDef = {
  label: string;
  icon: ComponentType<IconProps>;
  iconClassName: string;
  valueSizeClassName: string;
  unit: string;
  positiveDirection: OrderStatTrendDirection | null;
  selectValue: (stats: OrderStats) => string;
  selectTrend: (stats: OrderStats) => TrendResult | null;
};

function resolveTone(
  direction: OrderStatTrendDirection | null,
  positiveDirection: OrderStatTrendDirection | null,
): OrderStatTrendTone {
  if (direction === null || positiveDirection === null) {
    return 'neutral';
  }

  return direction === positiveDirection ? 'positive' : 'negative';
}

const orderStatTileDefs: OrderStatTileDef[] = [
  {
    label: 'Tổng đơn hàng',
    icon: BillList,
    iconClassName: 'bg-info-soft text-info-ink',
    valueSizeClassName: 'text-xl',
    unit: 'đơn',
    positiveDirection: 'up',
    selectValue: (stats) => decimalFormatter.format(stats.totalOrders),
    selectTrend: (stats) =>
      formatSignedTrend(
        stats.totalOrdersTrendPercent,
        'tháng trước',
        formatPercentValue,
      ),
  },
  {
    label: 'Tổng giá trị',
    icon: WalletMoney,
    iconClassName: 'bg-success/15 text-success',
    valueSizeClassName: 'text-lg',
    unit: 'VND',
    positiveDirection: 'up',
    selectValue: (stats) => decimalFormatter.format(stats.totalValue),
    selectTrend: (stats) =>
      formatSignedTrend(
        stats.totalValueTrendPercent,
        'tháng trước',
        formatPercentValue,
      ),
  },
  {
    label: 'Đã giao',
    icon: Delivery,
    iconClassName: 'bg-violet-soft text-violet-ink',
    valueSizeClassName: 'text-lg',
    unit: 'VND',
    positiveDirection: null,
    selectValue: (stats) => decimalFormatter.format(stats.completedValue),
    selectTrend: (stats) =>
      formatShareOfTotal(
        stats.completedValuePercentOfTotal,
        'so với tổng giá trị',
      ),
  },
  {
    label: 'Đang thực hiện',
    icon: Refresh,
    iconClassName: 'bg-warning-soft text-warning-ink',
    valueSizeClassName: 'text-xl',
    unit: 'đơn',
    positiveDirection: null,
    selectValue: (stats) => decimalFormatter.format(stats.inProgress),
    selectTrend: (stats) =>
      formatShareOfTotal(stats.inProgressPercentOfTotal, 'so với tổng số đơn'),
  },
  {
    label: 'Trễ hạn',
    icon: DangerTriangle,
    iconClassName: 'bg-destructive/15 text-destructive',
    valueSizeClassName: 'text-xl',
    unit: 'đơn',
    positiveDirection: 'down',
    selectValue: (stats) => decimalFormatter.format(stats.expired),
    selectTrend: (stats) =>
      formatSignedTrend(stats.expiredTrendCount, 'tuần trước', String),
  },
  {
    label: 'Hoàn thành',
    icon: CheckCircle,
    iconClassName: 'bg-success/15 text-success',
    valueSizeClassName: 'text-xl',
    unit: 'đơn',
    positiveDirection: null,
    selectValue: (stats) => decimalFormatter.format(stats.completed),
    selectTrend: (stats) =>
      formatShareOfTotal(stats.completedPercentOfTotal, 'so với tổng số đơn'),
  },
];

export function buildOrderStatTiles(stats: OrderStats): OrderStatTile[] {
  return orderStatTileDefs.map((def) => {
    const trend = def.selectTrend(stats);

    return {
      label: def.label,
      value: def.selectValue(stats),
      unit: def.unit,
      trend: trend && {
        ...trend,
        tone: resolveTone(trend.direction, def.positiveDirection),
      },
      icon: def.icon,
      iconClassName: def.iconClassName,
      valueSizeClassName: def.valueSizeClassName,
    };
  });
}
