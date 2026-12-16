import { useSuspenseQuery } from '@tanstack/react-query';
import { supplierOptionsQueryOptions } from '@/features/suppliers/api';
import { updateSupplyFormDefaultValues } from '@/features/supplies/schemas/update-supply.schema';
import { withForm } from '@/hooks/use-app-form';

export const UpdateSupplyExtendedSection = withForm({
  defaultValues: updateSupplyFormDefaultValues,
  props: {
    disabled: false,
  },
  render: function Render({ form, disabled }) {
    // The route loader already prefetches this — resolves synchronously off cache.
    const { data: supplierSelectOptions } = useSuspenseQuery({
      ...supplierOptionsQueryOptions(),
      select: (supplierOptions) =>
        supplierOptions.map((supplier) => ({
          value: supplier.id,
          label: supplier.name,
        })),
    });

    return (
      <div>
        <div className="flex items-center gap-3 border-b border-border/60 px-4 py-4 sm:px-5">
          <div className="min-w-0">
            <h2 className="font-heading text-base font-medium text-foreground">
              Thông tin mở rộng
            </h2>
            <p className="text-sm text-muted-foreground">
              Thông tin kỹ thuật bổ sung — không bắt buộc, có thể cập nhật sau
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-x-6 gap-y-5 px-4 py-5 sm:grid-cols-2 sm:px-5 lg:grid-cols-3">
          <form.AppField name="supplyGrade">
            {(field) => (
              <field.TextField
                label="Vật liệu / Mác thép"
                placeholder="VD: SS400, SUS304..."
                disabled={disabled}
              />
            )}
          </form.AppField>

          <form.AppField name="technicalStandard">
            {(field) => (
              <field.TextField
                label="Tiêu chuẩn kỹ thuật"
                placeholder="Nhập tiêu chuẩn áp dụng"
                disabled={disabled}
              />
            )}
          </form.AppField>

          <form.AppField name="dimensions">
            {(field) => (
              <field.TextField
                label="Kích thước / Độ dày"
                placeholder="VD: 3x1500x3000 mm"
                disabled={disabled}
              />
            )}
          </form.AppField>

          <form.AppField name="specificWeight">
            {(field) => (
              <field.NumberField
                label="Trọng lượng riêng (kg/m³)"
                placeholder="0"
                disabled={disabled}
              />
            )}
          </form.AppField>

          <form.AppField name="minStock">
            {(field) => (
              <field.NumberField
                label="Định mức tồn tối thiểu"
                placeholder="0"
                disabled={disabled}
              />
            )}
          </form.AppField>

          <form.AppField name="vatPercent">
            {(field) => (
              <field.NumberField
                label="Thuế suất VAT mặc định (%)"
                placeholder="10"
                disabled={disabled}
              />
            )}
          </form.AppField>

          <form.AppField name="colorSurface">
            {(field) => (
              <field.TextField
                label="Màu sắc / Bề mặt"
                placeholder="Nhập màu sắc, bề mặt"
                disabled={disabled}
              />
            )}
          </form.AppField>

          <form.AppField name="origin">
            {(field) => (
              <field.TextField
                label="Xuất xứ"
                placeholder="Nhập xuất xứ"
                disabled={disabled}
              />
            )}
          </form.AppField>

          <form.AppField name="supplierId">
            {(field) => (
              <field.SelectField
                label="Nhà cung cấp chính"
                placeholder="Chọn nhà cung cấp"
                options={supplierSelectOptions}
                disabled={disabled}
              />
            )}
          </form.AppField>

          <form.AppField name="leadTime">
            {(field) => (
              <field.TextField
                label="Thời gian giao hàng"
                placeholder="VD: 7 ngày"
                disabled={disabled}
              />
            )}
          </form.AppField>

          <form.AppField name="description">
            {(field) => (
              <field.TextareaField
                label="Mô tả chi tiết"
                placeholder="Nhập mô tả chi tiết về vật tư"
                disabled={disabled}
                className="sm:col-span-2 lg:col-span-3"
              />
            )}
          </form.AppField>
        </div>
      </div>
    );
  },
});
