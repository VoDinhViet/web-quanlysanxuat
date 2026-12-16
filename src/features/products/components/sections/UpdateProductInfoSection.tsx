import { useSuspenseQuery } from '@tanstack/react-query';
import { PackageSearch } from 'lucide-react';
import type { ComboboxOption } from '@/components/shared/composites/ComboboxField';
import { ComboboxField } from '@/components/shared/composites/ComboboxField';
import { useGetBusinessPartnerOptions } from '@/features/business-partners/api';
import { ProductImageField } from '@/features/products/components/composites/ProductImageField';
import { UploadProductDocuments } from '@/features/products/components/composites/UploadProductDocuments';
import { updateProductFormDefaultValues } from '@/features/products/schemas/update-product.schema';
import { unitOptionsQueryOptions } from '@/features/units/api';
import { withForm } from '@/hooks/use-app-form';
import { itemStatusLabels } from '@/lib/types/item.type';
import { buildOptionsFromLabels } from '@/lib/utils';

const statusOptions = buildOptionsFromLabels(itemStatusLabels);

export const UpdateProductInfoSection = withForm({
  defaultValues: updateProductFormDefaultValues,
  props: {
    disabled: false,
    selectedPartner: undefined as ComboboxOption | undefined,
  },
  render: function Render({ form, disabled, selectedPartner }) {
    const partner = useGetBusinessPartnerOptions();
    // The route loader already prefetches this — resolves synchronously off cache.
    const { data: unitSelectOptions } = useSuspenseQuery({
      ...unitOptionsQueryOptions(),
      select: (unitOptions) =>
        unitOptions.map((unit) => ({ value: unit.id, label: unit.name })),
    });

    return (
      <div>
        <div className="flex items-center gap-3 border-b border-border px-4 py-4 sm:px-5">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <PackageSearch className="size-5" />
          </div>
          <div className="min-w-0">
            <h2 className="font-heading text-base font-medium text-foreground">
              Thông tin sản phẩm
            </h2>
            <p className="text-sm text-muted-foreground">
              Thông tin định danh, phân loại và đơn vị tính của sản phẩm
            </p>
          </div>
        </div>

        <div className="px-4 py-5 sm:px-5">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-[1fr_auto]">
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
              <form.AppField name="code">
                {(field) => (
                  <field.TextField
                    label="Mã sản phẩm"
                    placeholder="Tự động sinh nếu để trống"
                    disabled={disabled}
                  />
                )}
              </form.AppField>

              <form.AppField name="revision">
                {(field) => (
                  <field.TextField
                    label="Phiên bản"
                    placeholder="Mặc định R01"
                    disabled={disabled}
                  />
                )}
              </form.AppField>

              <form.AppField name="name">
                {(field) => (
                  <field.TextField
                    label="Tên sản phẩm"
                    required
                    placeholder="Nhập tên sản phẩm"
                    disabled={disabled}
                  />
                )}
              </form.AppField>

              <form.AppField name="unitId">
                {(field) => (
                  <field.SelectField
                    label="Đơn vị tính"
                    required
                    placeholder="Chọn đơn vị tính"
                    options={unitSelectOptions}
                    disabled={disabled}
                  />
                )}
              </form.AppField>

              <form.Field name="partnerId">
                {(field) => (
                  <ComboboxField
                    id={field.name}
                    label="Khách hàng"
                    placeholder="Chọn khách hàng"
                    value={field.state.value || undefined}
                    onValueChange={(next) => field.handleChange(next ?? '')}
                    onBlur={field.handleBlur}
                    isInvalid={
                      field.state.meta.isTouched &&
                      field.state.meta.errors.length > 0
                    }
                    errors={field.state.meta.errors}
                    options={partner.options}
                    onSearchChange={partner.onSearchChange}
                    isPending={partner.isFetching}
                    initialOption={selectedPartner}
                    emptyMessage="Không tìm thấy khách hàng"
                    disabled={disabled}
                  />
                )}
              </form.Field>

              <form.AppField name="status">
                {(field) => (
                  <field.RadioPillField
                    label="Trạng thái"
                    required
                    options={statusOptions}
                    disabled={disabled}
                  />
                )}
              </form.AppField>

              <form.AppField name="note">
                {(field) => (
                  <field.TextareaField
                    label="Ghi chú"
                    placeholder="Nhập ghi chú (không bắt buộc)"
                    disabled={disabled}
                    className="sm:col-span-2 lg:col-span-3"
                  />
                )}
              </form.AppField>
            </div>

            <form.Field name="image">
              {(field) => (
                <ProductImageField
                  value={field.state.value}
                  onChange={field.handleChange}
                  disabled={disabled}
                />
              )}
            </form.Field>
          </div>

          <div className="mt-6 border-t border-border pt-5">
            <form.Field name="files">
              {(field) => (
                <UploadProductDocuments
                  value={field.state.value}
                  onChange={field.handleChange}
                  disabled={disabled}
                />
              )}
            </form.Field>
          </div>
        </div>
      </div>
    );
  },
});
