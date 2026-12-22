import {
  ChecklistMinimalistic,
  DangerTriangle,
  Filter,
  Sledgehammer,
  TrashBinTrash,
} from '@solar-icons/react';
import type { RadioCardOption } from '@/components/shared/composites/RadioCardField';
import { RadioCardField } from '@/components/shared/composites/RadioCardField';
import { OqcDetailSectionCard } from '@/features/oqc/components/layouts/OqcDetailSectionCard';
import {
  confirmOqcFormDefaultValues,
  confirmOqcSchema,
} from '@/features/oqc/schemas/confirm-oqc.schema';
import { withForm } from '@/hooks/use-app-form';
import { decimalFormatter } from '@/lib/currency';
import {
  OqcDisposition,
  oqcDispositionDescriptions,
  oqcDispositionLabels,
  splitDispositions,
} from '@/lib/types/oqc.type';
import { cn, roundDecimal } from '@/lib/utils';

const sortOption: RadioCardOption<OqcDisposition> = {
  value: OqcDisposition.SORT,
  label: oqcDispositionLabels[OqcDisposition.SORT],
  description: oqcDispositionDescriptions[OqcDisposition.SORT],
  icon: Filter,
  activeClassName: 'border-primary',
  chipClassName: 'bg-info-soft text-info-ink',
  badgeClassName: 'bg-primary text-primary-foreground',
};

const acceptOption: RadioCardOption<OqcDisposition> = {
  value: OqcDisposition.ACCEPT,
  label: oqcDispositionLabels[OqcDisposition.ACCEPT],
  description: oqcDispositionDescriptions[OqcDisposition.ACCEPT],
  icon: DangerTriangle,
  activeClassName: 'border-primary',
  chipClassName: 'bg-warning-soft text-warning-ink',
  badgeClassName: 'bg-primary text-primary-foreground',
};

// REWORK/SCRAP only exist for lots confirmed before the SORT flow — new lots pick ACCEPT or SORT.
const legacyOptions: RadioCardOption<OqcDisposition>[] = [
  {
    value: OqcDisposition.REWORK,
    label: oqcDispositionLabels[OqcDisposition.REWORK],
    description: oqcDispositionDescriptions[OqcDisposition.REWORK],
    icon: Sledgehammer,
    activeClassName: 'border-primary',
    chipClassName: 'bg-info-soft text-info-ink',
    badgeClassName: 'bg-primary text-primary-foreground',
  },
  {
    value: OqcDisposition.SCRAP,
    label: oqcDispositionLabels[OqcDisposition.SCRAP],
    description: oqcDispositionDescriptions[OqcDisposition.SCRAP],
    icon: TrashBinTrash,
    activeClassName: 'border-destructive',
    chipClassName: 'bg-destructive-soft text-destructive-ink',
    badgeClassName: 'bg-destructive text-destructive-foreground',
  },
];

type OkNgSplitProps = {
  quantity: number;
  unitName: string;
  ngQty: number | undefined;
  disposition: OqcDisposition;
};

// NG hợp lệ khi nằm trong [0, SL lô]; ngoài khoảng đó (hoặc chưa nhập) thì không có phần OK để hiển thị.
function resolveOkNgSplit({ quantity, ngQty }: OkNgSplitProps) {
  if (ngQty === undefined || ngQty < 0 || ngQty > quantity) {
    return null;
  }
  const okQty = roundDecimal(quantity - ngQty);
  return { okQty, ngQty };
}

// Where the NG part goes: SORT -> an internal NCR; ACCEPT -> the NG stock compartment (shippable).
function describeNgOutcome(disposition: OqcDisposition, ngQty: number) {
  if (disposition === OqcDisposition.ACCEPT) {
    return 'nhập tồn NG';
  }
  if (ngQty > 0) {
    return 'sinh NCR nội bộ';
  }
  return 'không sinh NCR';
}

// Hint under the NG field: an OK chip (derived, goes to stock) and an NG chip. Rendered inside
// FieldDescription (already a <p>), so it returns inline elements only.
function OkNgSplitPreview(props: OkNgSplitProps) {
  const split = resolveOkNgSplit(props);
  const { quantity, unitName, disposition } = props;

  if (!split) {
    return (
      <span className={cn(props.ngQty !== undefined && 'text-destructive')}>
        SL NG phải từ 0 đến {decimalFormatter.format(quantity)} {unitName} (SL
        lô).
      </span>
    );
  }

  return (
    <span className="mt-1 flex flex-wrap gap-2">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-1 text-success-ink">
        <span className="size-1.5 rounded-full bg-success" />
        <span className="font-semibold">
          {decimalFormatter.format(split.okQty)}
        </span>{' '}
        {unitName} OK nhập tồn OK
      </span>
      <span
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1',
          split.ngQty > 0
            ? 'bg-destructive-soft text-destructive-ink'
            : 'bg-muted text-muted-foreground',
        )}
      >
        <span
          className={cn(
            'size-1.5 rounded-full',
            split.ngQty > 0 ? 'bg-destructive' : 'bg-muted-foreground/50',
          )}
        />
        <span className="font-semibold">
          {decimalFormatter.format(split.ngQty)}
        </span>{' '}
        {unitName} NG {describeNgOutcome(disposition, split.ngQty)}
      </span>
    </span>
  );
}

// QUYẾT ĐỊNH XỬ LÝ — chỉ được render khi `result` (live) = FAIL, OqcDetailForm.tsx quyết định
// việc đó. Không chọn phương án nào vẫn lưu được (→ PENDING). Lô mới chọn ACCEPT hoặc SORT
// (cả hai tách OK/NG: QC nhập SL NG, SL OK tự tính); REWORK/SCRAP chỉ hiện lại cho lô cũ.
export const OqcDispositionCard = withForm({
  defaultValues: confirmOqcFormDefaultValues,
  validators: { onDynamic: confirmOqcSchema },
  props: {
    disabled: false,
    quantity: 0,
    unitName: '',
    showLegacyDispositions: false,
  },
  render: function Render({
    form,
    disabled,
    quantity,
    unitName,
    showLegacyDispositions,
  }) {
    const options = [
      acceptOption,
      sortOption,
      ...(showLegacyDispositions ? legacyOptions : []),
    ];

    return (
      <OqcDetailSectionCard
        icon={ChecklistMinimalistic}
        title="Quyết định xử lý"
        description="Chọn hướng xử lý cho lô hàng không đạt (FAIL)"
      >
        <div className="space-y-4">
          <form.Field name="disposition">
            {(field) => (
              <RadioCardField
                field={field}
                options={options}
                disabled={disabled}
                columns={options.length > 2 ? 3 : 2}
              />
            )}
          </form.Field>

          <form.Subscribe selector={(state) => state.values.disposition}>
            {(disposition) => {
              if (disposition && splitDispositions.includes(disposition)) {
                return (
                  <form.AppField
                    name="ngQty"
                    listeners={{
                      onChange: ({ value }) =>
                        form.setFieldValue(
                          'okQty',
                          value === undefined
                            ? undefined
                            : roundDecimal(quantity - value),
                        ),
                    }}
                  >
                    {(field) => (
                      <field.NumberField
                        className="max-w-xs"
                        label={`SL NG (${unitName})`}
                        required
                        placeholder="0"
                        thousandSeparator={false}
                        disabled={disabled}
                        description={
                          <OkNgSplitPreview
                            quantity={quantity}
                            unitName={unitName}
                            ngQty={field.state.value}
                            disposition={disposition}
                          />
                        }
                      />
                    )}
                  </form.AppField>
                );
              }

              if (disposition === OqcDisposition.REWORK) {
                return (
                  <p className="rounded-lg bg-info-soft px-3 py-2.5 text-xs font-medium text-info-ink">
                    Chuyển "Đang rework" — trả xưởng sửa lại, QC lấy mẫu và xác
                    nhận lại trên cùng phiếu này tới khi PASS.
                  </p>
                );
              }

              if (disposition === OqcDisposition.SCRAP) {
                return (
                  <p className="rounded-lg bg-destructive-soft px-3 py-2.5 text-xs font-medium text-destructive-ink">
                    Hoàn thành ngay — loại bỏ hẳn lô hàng, giải phóng lại quota
                    lô của công đoạn.
                  </p>
                );
              }

              return null;
            }}
          </form.Subscribe>

          <form.AppField name="dispositionNote">
            {(field) => (
              <field.TextareaField
                label="Ghi chú quyết định"
                placeholder="Ghi chú thêm về hướng xử lý (nếu có)"
                maxLength={500}
                disabled={disabled}
              />
            )}
          </form.AppField>
        </div>
      </OqcDetailSectionCard>
    );
  },
});
