import { useField } from '@tanstack/react-form';
import { useEffect } from 'react';
import type { ComboboxOption } from '@/components/shared/composites/ComboboxField';
import { ComboboxField } from '@/components/shared/composites/ComboboxField';
import { useGetBusinessPartnerOptions } from '@/features/business-partners/api';
import { PurchaseOrderLinks } from '@/features/inventory-receipts/components/primitives/InventoryReceiptTableCells';
import { getReceiptDateRange } from '@/features/inventory-receipts/constants/receipt-date';
import { updateInventoryReceiptFormDefaultValues } from '@/features/inventory-receipts/schemas/update-inventory-receipt.schema';
import { useGetProductionJobOptions } from '@/features/production-jobs/api';
import { useGetSupplierOptions } from '@/features/suppliers/api';
import { withForm } from '@/hooks/use-app-form';
import type { InventoryReceiptPurchaseOrderRef } from '@/lib/types/inventory-receipt.type';
import {
  InventoryReceiptType,
  inventoryReceiptTypeLabels,
} from '@/lib/types/inventory-receipt.type';
import { buildOptionsFromLabels } from '@/lib/utils';

const receiptTypeOptions = buildOptionsFromLabels(inventoryReceiptTypeLabels);

// Không có `code` — bất biến sau khi tạo phiếu, hiển thị read-only qua prop thay vì field.
export const UpdateInventoryReceiptHeaderSection = withForm({
  defaultValues: updateInventoryReceiptFormDefaultValues,
  props: {
    disabled: false,
    receiptCode: '',
    initialSupplier: undefined as ComboboxOption | undefined,
    initialPartner: undefined as ComboboxOption | undefined,
    purchaseOrders: [] as InventoryReceiptPurchaseOrderRef[],
    initialProductionJob: undefined as ComboboxOption | undefined,
  },
  render: function Render({
    form,
    disabled,
    receiptCode,
    initialSupplier,
    initialPartner,
    purchaseOrders,
    initialProductionJob,
  }) {
    const { min, max } = getReceiptDateRange();
    const supplier = useGetSupplierOptions();
    const partner = useGetBusinessPartnerOptions();
    // `null` — mọi trạng thái Job: sửa phiếu nháp cũ vẫn cần thấy Job dù đã COMPLETED.
    const productionJob = useGetProductionJobOptions(null);
    const receiptType = useField({ form, name: 'receiptType' }).state.value;
    const isOther = receiptType === InventoryReceiptType.OTHER;
    const isReturn = receiptType === InventoryReceiptType.RETURN;
    const hasReason = isOther || isReturn;

    useEffect(() => {
      if (receiptType !== InventoryReceiptType.PURCHASE) {
        form.setFieldValue('supplierId', '');
      }
      if (!isReturn) {
        form.setFieldValue('partnerId', '');
      }
      if (receiptType !== InventoryReceiptType.PRODUCTION) {
        form.setFieldValue('productionJobId', '');
      }
      if (!hasReason) {
        form.setFieldValue('reason', '');
      }
    }, [receiptType, isReturn, hasReason, form]);

    const isPurchase = receiptType === InventoryReceiptType.PURCHASE;
    const isProduction = receiptType === InventoryReceiptType.PRODUCTION;

    return (
      <div className="overflow-hidden rounded-lg bg-card shadow-card">
        <div className="border-b border-border px-4 py-4 sm:px-5">
          <h2 className="font-heading text-base font-medium tracking-wide text-foreground uppercase">
            Phiếu nhập kho
          </h2>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            Mã phiếu: {receiptCode}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-x-6 gap-y-5 px-4 py-5 sm:grid-cols-2 sm:px-5 lg:grid-cols-4">
          <form.AppField name="receiptType">
            {(field) => (
              <field.SelectField
                label="Loại phiếu"
                required
                options={receiptTypeOptions}
                disabled={disabled}
              />
            )}
          </form.AppField>

          <form.AppField name="receiptDate">
            {(field) => (
              <field.DateField
                label="Ngày chứng từ"
                required
                disabled={disabled}
                minDate={min}
                maxDate={max}
              />
            )}
          </form.AppField>

          {isPurchase && (
            <form.Field name="supplierId">
              {(field) => (
                <ComboboxField
                  id={field.name}
                  label="Nhà cung cấp"
                  placeholder="Chọn nhà cung cấp"
                  value={field.state.value || undefined}
                  onValueChange={(next) => field.handleChange(next ?? '')}
                  onBlur={field.handleBlur}
                  options={supplier.options}
                  onSearchChange={supplier.onSearchChange}
                  isPending={supplier.isFetching}
                  initialOption={initialSupplier}
                  emptyMessage="Không tìm thấy nhà cung cấp"
                  disabled={disabled}
                />
              )}
            </form.Field>
          )}

          {isPurchase && purchaseOrders.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">
                Đơn đặt hàng NCC (PO)
              </p>
              <PurchaseOrderLinks purchaseOrders={purchaseOrders} />
            </div>
          )}

          {isReturn && (
            <form.Field name="partnerId">
              {(field) => (
                <ComboboxField
                  id={field.name}
                  label="Khách hàng cung cấp"
                  placeholder="Chọn khách hàng"
                  value={field.state.value || undefined}
                  onValueChange={(next) => field.handleChange(next ?? '')}
                  onBlur={field.handleBlur}
                  options={partner.options}
                  onSearchChange={partner.onSearchChange}
                  isPending={partner.isFetching}
                  initialOption={initialPartner}
                  emptyMessage="Không tìm thấy khách hàng"
                  disabled={disabled}
                />
              )}
            </form.Field>
          )}

          <form.AppField name="purchaseRequestId">
            {(field) => (
              <field.TextField
                label="Mã đề xuất mua hàng (PR)"
                placeholder="UUID đề xuất mua hàng liên quan (nếu có)"
                disabled={disabled}
              />
            )}
          </form.AppField>

          <form.AppField name="productionOrderId">
            {(field) => (
              <field.TextField
                label="Mã lệnh sản xuất (LSX)"
                placeholder="UUID lệnh sản xuất liên quan (nếu có)"
                disabled={disabled}
              />
            )}
          </form.AppField>

          {isProduction && (
            <form.Field name="productionJobId">
              {(field) => (
                <ComboboxField
                  id={field.name}
                  label="Lệnh sản xuất (Job)"
                  placeholder="Chọn Job cần nhập kho thành phẩm"
                  value={field.state.value || undefined}
                  onValueChange={(next) => field.handleChange(next ?? '')}
                  onBlur={field.handleBlur}
                  options={productionJob.options}
                  onSearchChange={productionJob.onSearchChange}
                  isPending={productionJob.isFetching}
                  initialOption={initialProductionJob}
                  emptyMessage="Không tìm thấy Job"
                  disabled={disabled}
                />
              )}
            </form.Field>
          )}

          {hasReason && (
            <form.AppField name="reason">
              {(field) => (
                <field.TextField
                  label="PO / Lý do"
                  required={isOther}
                  placeholder={
                    isOther
                      ? 'Ví dụ: Trả vật tư dư từ LSX..., Thu hồi vật tư...'
                      : 'Ví dụ: PO khách số..., vật tư gia công cho đơn...'
                  }
                  disabled={disabled}
                  className="sm:col-span-2"
                />
              )}
            </form.AppField>
          )}

          <form.AppField name="note">
            {(field) => (
              <field.TextareaField
                label="Ghi chú"
                placeholder="Ghi chú hiển thị trên phiếu"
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
