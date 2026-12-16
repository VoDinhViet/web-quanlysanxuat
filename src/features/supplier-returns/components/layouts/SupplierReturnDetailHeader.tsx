import { format, parseISO } from 'date-fns';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';

import { LinkButton } from '@/components/ui/button';
import { SupplierReturnDetailActions } from '@/features/supplier-returns/components/layouts/SupplierReturnDetailActions';
import { SupplierReturnStatusBadge } from '@/features/supplier-returns/components/primitives/SupplierReturnBadges';
import { vnZone } from '@/lib/time';
import type { SupplierReturnDetail } from '@/lib/types/supplier-return.type';

type SupplierReturnDetailHeaderProps = {
  supplierReturn: SupplierReturnDetail;
};

const quantityFormatter = new Intl.NumberFormat('vi-VN');

// Identity row + at-a-glance meta grid + header-level actions (SupplierReturnDetailActions) —
// same shell as PurchaseOrderDetailHeader.tsx, which embeds PurchaseOrderDetailActions the same
// way instead of a separate sticky footer.
export function SupplierReturnDetailHeader({
  supplierReturn,
}: SupplierReturnDetailHeaderProps) {
  // `item` null khi trả node COMPONENT nhận về từ OS-IN (không có đvt) — bỏ hẳn hậu tố đơn vị.
  const unitSuffix = supplierReturn.item
    ? ` ${supplierReturn.item.unit.name}`
    : '';

  return (
    <div className="flex flex-wrap items-start justify-between gap-4 px-4 py-4 sm:px-5 print:hidden">
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <LinkButton
            to="/manage/supplier-returns"
            search={{ page: 1, limit: 10 }}
            variant="ghost"
            aria-label="Quay lại danh sách trả NCC"
            className="-ml-1.5 gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            <span className="hidden sm:inline">Quay lại</span>
          </LinkButton>

          <span className="font-mono text-lg font-semibold text-foreground">
            {supplierReturn.code}
          </span>
          <SupplierReturnStatusBadge status={supplierReturn.status} />
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
          <MetaField
            label="Vật tư trả"
            value={
              <span>
                <span className="font-mono text-primary">
                  {supplierReturn.itemCode}
                </span>{' '}
                · {supplierReturn.itemName}
              </span>
            }
          />
          <MetaField
            label="SL trả"
            value={`${quantityFormatter.format(supplierReturn.quantity)}${unitSuffix}`}
          />
          <MetaField
            label="Ngày tạo phiếu"
            value={format(
              parseISO(supplierReturn.createdAt, { in: vnZone }),
              'dd/MM/yyyy HH:mm',
            )}
          />
        </div>
      </div>

      <SupplierReturnDetailActions supplierReturn={supplierReturn} />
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
