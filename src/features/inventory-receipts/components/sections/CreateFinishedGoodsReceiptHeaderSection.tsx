import { getReceiptDateRange } from '@/features/inventory-receipts/constants/receipt-date';
import { createFinishedGoodsReceiptFormDefaultValues } from '@/features/inventory-receipts/schemas/create-finished-goods-receipt.schema';
import { withForm } from '@/hooks/use-app-form';

// Phần ① của form nhập kho thành phẩm — phiếu không có PO/NCC/khách/Job và không qua IQC, nên chỉ
// cần ngày nhập, lý do và ghi chú.
export const CreateFinishedGoodsReceiptHeaderSection = withForm({
  defaultValues: createFinishedGoodsReceiptFormDefaultValues,
  props: { disabled: false },
  render: function Render({ form, disabled }) {
    const { min, max } = getReceiptDateRange();
    return (
      <div className="px-4 py-5 sm:px-5">
        <div>
          <h2 className="font-heading text-base font-medium text-foreground">
            ① Thông tin chung
          </h2>
          <p className="text-sm text-muted-foreground">
            Ngày nhập và lý do nhập thành phẩm vào kho.
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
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

          <form.AppField name="reason">
            {(field) => (
              <field.TextField
                label="Lý do nhập"
                required
                placeholder="Ví dụ: Thành phẩm tồn đầu kỳ, thu hồi thành phẩm..."
                disabled={disabled}
                className="sm:col-span-2"
              />
            )}
          </form.AppField>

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
