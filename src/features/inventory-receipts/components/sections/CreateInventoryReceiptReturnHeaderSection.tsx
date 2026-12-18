import { Radio } from '@base-ui/react/radio';
import { ComboboxField } from '@/components/shared/composites/ComboboxField';
import { RadioGroup } from '@/components/ui/radio-group';
import { useGetBusinessPartnerOptions } from '@/features/business-partners/api';
import { getReceiptDateRange } from '@/features/inventory-receipts/constants/receipt-date';
import { createInventoryReceiptReturnFormDefaultValues } from '@/features/inventory-receipts/schemas/create-inventory-receipt-return.schema';
import { withForm } from '@/hooks/use-app-form';

// Step 1 of the "Khách hàng" wizard: goods the customer supplies (not a return of goods it bought).
// The receipt type is fixed to RETURN, so the backend records it as customer-supplied (PARTNER);
// a "Khách hàng cung cấp" combobox replaces the supplier/PO/job comboboxes.
export const CreateInventoryReceiptReturnHeaderSection = withForm({
  defaultValues: createInventoryReceiptReturnFormDefaultValues,
  props: { disabled: false },
  render: function Render({ form, disabled }) {
    const { min, max } = getReceiptDateRange();
    const partner = useGetBusinessPartnerOptions();

    return (
      <div className="px-4 py-5 sm:px-5">
        <div>
          <h2 className="font-heading text-base font-medium text-foreground">
            ① Thông tin chung
          </h2>
          <p className="text-sm text-muted-foreground">
            Khách hàng cung cấp, ngày chứng từ và yêu cầu QC cho phiếu này.
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
          <form.Field name="partnerId">
            {(field) => (
              <div className="sm:col-span-2">
                <ComboboxField
                  id={field.name}
                  label="Khách hàng cung cấp"
                  required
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
                  emptyMessage="Không tìm thấy khách hàng"
                  disabled={disabled}
                />
              </div>
            )}
          </form.Field>

          <form.AppField name="reason">
            {(field) => (
              <field.TextField
                label="PO / Lý do"
                required
                placeholder="Ví dụ: PO khách số..., vật tư gia công cho đơn..."
                disabled={disabled}
                className="sm:col-span-2"
              />
            )}
          </form.AppField>

          <form.AppField name="receiptDate">
            {(field) => (
              <field.DateField
                label="Ngày nhập"
                required
                disabled={disabled}
                minDate={min}
                maxDate={max}
              />
            )}
          </form.AppField>

          {/* `requiresIqc` stays a boolean here (the purchase lane's RadioPillField uses "no"/"yes"):
              the later sections are typed against CreateInventoryReceiptSchema. */}
          <form.Field name="requiresIqc">
            {(field) => (
              <div className="flex flex-col gap-3 lg:col-span-3">
                <span className="flex gap-2 text-xs leading-snug font-medium text-foreground">
                  Yêu cầu QC (IQC) <span className="text-destructive">*</span>
                </span>
                <RadioGroup
                  value={field.state.value ? 'yes' : 'no'}
                  onValueChange={(value) => field.handleChange(value === 'yes')}
                  disabled={disabled}
                  className="flex flex-row flex-wrap gap-2"
                >
                  {[
                    { value: 'yes', label: 'Yêu cầu QC' },
                    { value: 'no', label: 'Không yêu cầu QC' },
                  ].map((option) => (
                    <Radio.Root
                      key={option.value}
                      value={option.value}
                      className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-input px-4 text-xs font-medium text-foreground data-checked:border-primary data-checked:bg-primary/5 data-checked:text-primary"
                    >
                      {option.label}
                    </Radio.Root>
                  ))}
                </RadioGroup>
              </div>
            )}
          </form.Field>

          <form.AppField name="note">
            {(field) => (
              <field.TextareaField
                label="Ghi chú"
                placeholder="Ghi chú hiển thị trên phiếu (nếu có)"
                disabled={disabled}
                className="sm:col-span-2 lg:col-span-4"
              />
            )}
          </form.AppField>
        </div>
      </div>
    );
  },
});
