import { useQuery } from '@tanstack/react-query';
import { Building2 } from 'lucide-react';
import type { ReactNode } from 'react';

import { SupplierReturnDetailSectionCard } from '@/features/supplier-returns/components/layouts/SupplierReturnDetailSectionCard';
import { supplierQueryOptions } from '@/features/suppliers/api';
import { useHasPermission } from '@/hooks/use-permissions';
import type { SupplierRef } from '@/lib/types/supplier.type';

type SupplierReturnSupplierInfoCardProps = {
  supplier: SupplierRef;
};

export function SupplierReturnSupplierInfoCard({
  supplier,
}: SupplierReturnSupplierInfoCardProps) {
  const canReadSupplier = useHasPermission('suppliers:read');
  const { data: supplierDetail } = useQuery({
    ...supplierQueryOptions(supplier.id),
    enabled: canReadSupplier,
  });

  const primaryRepresentative =
    supplierDetail?.representatives.find((rep) => rep.isPrimary) ??
    supplierDetail?.representatives.at(0);

  return (
    <SupplierReturnDetailSectionCard
      icon={Building2}
      title="Nhà cung cấp"
      description={`Mã NCC: ${supplier.code}`}
    >
      <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
        <InfoField label="Tên NCC" value={supplier.name} />
        <InfoField
          label="Người liên hệ"
          value={primaryRepresentative?.name ?? '—'}
        />
        <InfoField label="Địa chỉ" value={supplierDetail?.address ?? '—'} />
        <InfoField
          label="Điện thoại"
          value={supplierDetail?.phoneNumber ?? '—'}
        />
      </dl>
    </SupplierReturnDetailSectionCard>
  );
}

type InfoFieldProps = {
  label: string;
  value: ReactNode;
};

function InfoField({ label, value }: InfoFieldProps) {
  return (
    <div className="min-w-0 space-y-1">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium break-words text-foreground">
        {value}
      </dd>
    </div>
  );
}
