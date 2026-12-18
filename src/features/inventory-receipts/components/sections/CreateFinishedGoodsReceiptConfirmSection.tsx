import { useField } from '@tanstack/react-form';
import { format, parseISO } from 'date-fns';

import { InventoryReceiptStatusFlow } from '@/features/inventory-receipts/components/composites/InventoryReceiptStatusFlow';
import { createFinishedGoodsReceiptFormDefaultValues } from '@/features/inventory-receipts/schemas/create-finished-goods-receipt.schema';
import { withForm } from '@/hooks/use-app-form';
import { vnZone } from '@/lib/time';

type PreviewFieldProps = {
  label: string;
  value: string;
};

function PreviewField({ label, value }: PreviewFieldProps) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium text-foreground">{value}</p>
    </div>
  );
}

// Phần dưới của bước ③ — xem lại thông tin phiếu sẽ tạo trước khi Lưu nháp/Xác nhận.
export const CreateFinishedGoodsReceiptConfirmSection = withForm({
  defaultValues: createFinishedGoodsReceiptFormDefaultValues,
  props: { disabled: false },
  render: function Render({ form }) {
    const receiptDate = useField({ form, name: 'receiptDate' }).state.value;
    const reason = useField({ form, name: 'reason' }).state.value;
    const note = useField({ form, name: 'note' }).state.value;

    return (
      <div className="border-t border-border px-4 py-5 sm:px-5">
        <div>
          <h2 className="font-heading text-base font-medium text-foreground">
            Lưu nháp hoặc xác nhận
          </h2>
          <p className="text-sm text-muted-foreground">
            Kiểm tra lại thông tin phiếu trước khi lưu.
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <PreviewField label="Nguồn nhập" value="Nhập thành phẩm thủ công" />
          <PreviewField
            label="Ngày nhập"
            value={
              receiptDate
                ? format(parseISO(receiptDate, { in: vnZone }), 'dd/MM/yyyy')
                : '—'
            }
          />
          <PreviewField label="Lý do nhập" value={reason || '—'} />
          <PreviewField label="Ghi chú" value={note || 'Không có'} />
        </div>

        <InventoryReceiptStatusFlow
          requiresIqc={false}
          note="Thành phẩm từ lệnh sản xuất tự có phiếu sau OQC; phiếu này cho nhập ngoài sản xuất."
        />
      </div>
    );
  },
});
