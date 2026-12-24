import type { LucideIcon } from 'lucide-react';
import { Factory, FileWarning, SearchCheck, TriangleAlert } from 'lucide-react';

import type { NgSummary } from '@/lib/types/ng-summary.type';

type NgStatTile = {
  label: string;
  icon: LucideIcon;
  iconClassName: string;
  quantityKey: keyof NgSummary['totals'];
  hasShare: boolean;
};

export const ngStatTiles: NgStatTile[] = [
  {
    label: 'Tổng NG',
    icon: TriangleAlert,
    iconClassName: 'bg-destructive-soft text-destructive-ink',
    quantityKey: 'totalNgQty',
    hasShare: false,
  },
  {
    label: 'NG công đoạn',
    icon: Factory,
    iconClassName: 'bg-warning-soft text-warning-ink',
    quantityKey: 'operationNgQty',
    hasShare: true,
  },
  {
    label: 'NG OQC',
    icon: SearchCheck,
    iconClassName: 'bg-info-soft text-info-ink',
    quantityKey: 'oqcNgQty',
    hasShare: true,
  },
  {
    label: 'Đã chuyển NCR',
    icon: FileWarning,
    iconClassName: 'bg-violet-soft text-violet-ink',
    quantityKey: 'ncrNgQty',
    hasShare: false,
  },
];
