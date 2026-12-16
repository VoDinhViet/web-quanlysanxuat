import { useSuspenseQuery } from '@tanstack/react-query';
import type { ComboboxOption } from '@/components/shared/composites/ComboboxField';
import { ComboboxField } from '@/components/shared/composites/ComboboxField';
import { useGetBusinessPartnerOptions } from '@/features/business-partners/api';
import { itemCategoryOptionsQueryOptions } from '@/features/item-categories/api';
import { SupplyImageField } from '@/features/supplies/components/composites/SupplyImageField';
import { updateSupplyFormDefaultValues } from '@/features/supplies/schemas/update-supply.schema';
import { unitOptionsQueryOptions } from '@/features/units/api';
import { withForm } from '@/hooks/use-app-form';
import { itemStatusLabels } from '@/lib/types/item.type';
import { buildOptionsFromLabels } from '@/lib/utils';

const statusOptions = buildOptionsFromLabels(itemStatusLabels);

export const UpdateSupplyInfoSection = withForm({
  defaultValues: updateSupplyFormDefaultValues,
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

    const { data: itemCategoryOptions } = useSuspenseQuery(
      itemCategoryOptionsQueryOptions(),
    );
    // The empty value lets the user clear the optional group again.
    const itemCategorySelectOptions = [
      { value: '', label: 'Không có nhóm' },
      ...itemCategoryOptions.map((category) => ({
        value: category.id,
        label: category.name,
      })),
    ];

    return (
      <div>
        <div className="flex items-center gap-3 border-b border-border/60 px-4 py-4 sm:px-5">
          <div className="min-w-0">
            <h2 className="font-heading text-base font-medium text-foreground">
              Thông tin vật tư
            </h2>
            <p className="text-sm text-muted-foreground">
              Thông tin định danh, phân loại và đơn vị tính của vật tư
            </p>
          </div>
        </div>

        <div className="px-4 py-5 sm:px-5">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-[1fr_auto]">
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
              <form.AppField name="code">
                {(field) => (
                  <field.TextField
                    label="Mã vật tư"
                    required
                    placeholder="Nhập mã vật tư"
                    disabled={disabled}
                  />
                )}
              </form.AppField>

              <form.AppField name="name">
                {(field) => (
                  <field.TextField
                    label="Tên vật tư"
                    required
                    placeholder="Nhập tên vật tư"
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

              <form.AppField name="itemCategoryId">
                {(field) => (
                  <field.SelectField
                    label="Nhóm vật tư"
                    placeholder="Không có nhóm"
                    options={itemCategorySelectOptions}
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
                <SupplyImageField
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
