import { useField } from '@tanstack/react-form';
import { format, parseISO } from 'date-fns';

import { InventoryReceiptStatusBadge } from '@/features/inventory-receipts/components/primitives/InventoryReceiptBadges';
import { createFinishedGoodsReceiptFormDefaultValues } from '@/features/inventory-receipts/schemas/create-finished-goods-receipt.schema';
import { withForm } from '@/hooks/use-app-form';
import { vnZone } from '@/lib/time';
import {
  InventoryReceiptStatus,
  inventoryReceiptStatusDescriptions,
} from '@/lib/types/inventory-receipt.type';

const previewStatuses = [
  InventoryReceiptStatus.DRAFT,
  InventoryReceiptStatus.PENDING_RECEIPT,
] as const;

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

        <div className="mt-4 rounded-md bg-muted/30 p-4">
          <p className="text-xs font-medium text-foreground">
            Ý nghĩa trạng thái
          </p>
          <ul className="mt-2 space-y-1.5">
            {previewStatuses.map((status) => (
              <li key={status} className="flex items-start gap-2 text-xs">
                <InventoryReceiptStatusBadge
                  status={status}
                  className="mt-0.5 shrink-0 text-xs"
                />
                <span className="text-muted-foreground">
                  {inventoryReceiptStatusDescriptions[status]}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-3 text-xs text-muted-foreground">
          Phiếu thành phẩm không qua IQC: bấm Xác nhận để chuyển sang{' '}
          <strong className="font-medium text-foreground">Chờ nhập kho</strong>,
          kho bấm “Xác nhận nhập kho” ở trang chi tiết để cộng tồn.
        </p>
      </div>
    );
  },
});
