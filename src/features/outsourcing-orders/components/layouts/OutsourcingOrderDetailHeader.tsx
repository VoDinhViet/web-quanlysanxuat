import { format, parseISO } from 'date-fns';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';

import { LinkButton } from '@/components/ui/button';
import { OutsourcingOrderDetailActions } from '@/features/outsourcing-orders/components/layouts/OutsourcingOrderDetailActions';
import { OutsourcingOrderStatusBadge } from '@/features/outsourcing-orders/components/primitives/OutsourcingOrderBadges';
import { vnZone } from '@/lib/time';
import type { OutsourcingOrderDetail } from '@/lib/types/outsourcing-order.type';

type OutsourcingOrderDetailHeaderProps = {
  order: OutsourcingOrderDetail;
};

// Identity row + at-a-glance meta grid + header-level actions — same shell as
// OutsourcingReceiptDetailHeader.tsx. Badge dùng `status` (đã gộp tiến độ nhận hàng), cùng badge
// cột Trạng thái của bảng danh sách.
export function OutsourcingOrderDetailHeader({
  order,
}: OutsourcingOrderDetailHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4 px-4 py-4 sm:px-5 print:hidden">
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <LinkButton
            to="/manage/outsourcing-orders"
            search={{ page: 1, limit: 10 }}
            variant="ghost"
            aria-label="Quay lại danh sách gia công ngoài"
            className="-ml-1.5 gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            <span className="hidden sm:inline">Quay lại</span>
          </LinkButton>

          <span className="font-mono text-lg font-semibold text-foreground">
            {order.code}
          </span>
          <OutsourcingOrderStatusBadge status={order.status} />
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
          <MetaField label="Nhà cung cấp" value={order.supplier.name} />
          <MetaField
            label="Ngày gửi"
            value={format(
              parseISO(order.sendDate, { in: vnZone }),
              'dd/MM/yyyy',
            )}
          />
          <MetaField
            label="Ngày hẹn về"
            value={
              order.expectedReturnDate
                ? format(
                    parseISO(order.expectedReturnDate, { in: vnZone }),
                    'dd/MM/yyyy',
                  )
                : '—'
            }
          />
        </div>
      </div>

      <OutsourcingOrderDetailActions order={order} />
    </div>
  );
}

type MetaFieldProps = {
  label: string;
  value: ReactNode;
};

function MetaField({ label, value }: MetaFieldProps) {
  return (
    <div className="min-w-0 space-y-1">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p className="truncate text-sm font-medium text-foreground">{value}</p>
    </div>
  );
}
