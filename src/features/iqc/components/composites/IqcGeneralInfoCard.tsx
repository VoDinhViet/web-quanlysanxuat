import type { IconProps } from '@solar-icons/react';
import {
  Buildings2,
  Calendar,
  Document,
  InfoCircle,
  User,
} from '@solar-icons/react';
import { format, parseISO } from 'date-fns';
import type { ComponentType, ReactNode } from 'react';
import { DateTimePicker } from '@/components/shared/composites/DateTimePicker';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { IqcSupplyStrip } from '@/features/iqc/components/composites/IqcSupplyStrip';
import { IqcDetailSectionCard } from '@/features/iqc/components/layouts/IqcDetailSectionCard';
import { IqcPoOrReasonCell } from '@/features/iqc/components/primitives/IqcTableCells';
import type { IqcDetailFormApi } from '@/features/iqc/hooks/use-iqc-detail-form';
import { vnZone } from '@/lib/time';
import type { IqcDetail } from '@/lib/types/iqc.type';

type IqcGeneralInfoCardProps = {
  form: IqcDetailFormApi;
  iqc: IqcDetail;
  disabled?: boolean;
};

// THÔNG TIN CHUNG — dải vật tư (xem IqcSupplyStrip.tsx) + tham chiếu (NCC, PO/lý do, người
// tạo, ngày tạo, gộp từ IqcDetailReferenceCard cũ đã xoá) + field user sửa được ở card này: Ngày
// kiểm tra (gộp từ IqcAqlInputCard cũ đã xoá cùng đợt bỏ AQL). Tham chiếu render dạng ô
// label/icon/value xếp chồng, mỗi ô có icon riêng cho dễ quét mắt, thay vì hàng dt/dd dẹt.
export function IqcGeneralInfoCard({
  form,
  iqc,
  disabled,
}: IqcGeneralInfoCardProps) {
  return (
    <IqcDetailSectionCard
      icon={InfoCircle}
      title="Thông tin chung"
      description="Vật tư, nguồn gốc và thời điểm kiểm tra"
    >
      <div className="space-y-5">
        <div className="border-b border-border pb-5">
          <IqcSupplyStrip iqc={iqc} />
        </div>

        <div className="space-y-3">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Tham chiếu
          </p>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
            <InfoTile
              icon={Buildings2}
              label={iqc.customer ? 'Khách hàng' : 'Nhà cung cấp'}
              value={iqc.supplier?.name ?? iqc.customer?.name ?? '—'}
            />
            <InfoTile
              icon={Document}
              label="PO / Lý do"
              value={
                <IqcPoOrReasonCell
                  purchaseOrder={iqc.purchaseOrder}
                  reason={iqc.reason}
                />
              }
            />
            <InfoTile
              icon={User}
              label="Người tạo"
              value={iqc.creatorBy?.fullName ?? '—'}
            />
            <InfoTile
              icon={Calendar}
              label="Ngày tạo"
              value={format(
                parseISO(iqc.createdAt, { in: vnZone }),
                'dd/MM/yyyy HH:mm',
              )}
            />
          </dl>
        </div>

        <div className="border-t border-border pt-5 sm:max-w-xs">
          <form.Field name="inspectionDate">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched &&
                field.state.meta.errors.length > 0;

              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel className="text-xs font-medium text-foreground">
                    Ngày kiểm tra
                  </FieldLabel>
                  <DateTimePicker
                    value={field.state.value}
                    onChange={field.handleChange}
                    onBlur={field.handleBlur}
                    disabled={disabled}
                  />
                  <FieldError errors={field.state.meta.errors} />
                </Field>
              );
            }}
          </form.Field>
        </div>
      </div>
    </IqcDetailSectionCard>
  );
}

type InfoTileProps = {
  icon: ComponentType<IconProps>;
  label: string;
  value: ReactNode;
};

function InfoTile({ icon: Icon, label, value }: InfoTileProps) {
  return (
    <div className="min-w-0 space-y-1">
      <dt className="flex items-center gap-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
        <Icon className="size-3" />
        {label}
      </dt>
      <dd className="truncate text-sm font-medium text-foreground">{value}</dd>
    </div>
  );
}
