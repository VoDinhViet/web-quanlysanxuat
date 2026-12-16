import { useField } from '@tanstack/react-form';
import { useQuery } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
import { businessPartnerQueryOptions } from '@/features/business-partners/api';
import { InventoryReceiptStatusBadge } from '@/features/inventory-receipts/components/primitives/InventoryReceiptBadges';
import { createInventoryReceiptReturnFormDefaultValues } from '@/features/inventory-receipts/schemas/create-inventory-receipt-return.schema';
import { withForm } from '@/hooks/use-app-form';
import { vnZone } from '@/lib/time';
import {
  InventoryReceiptAssetType,
  InventoryReceiptStatus,
  inventoryReceiptAssetTypeLabels,
  inventoryReceiptStatusDescriptions,
} from '@/lib/types/inventory-receipt.type';

const previewStatuses = [
  InventoryReceiptStatus.DRAFT,
  InventoryReceiptStatus.PENDING_RECEIPT,
  InventoryReceiptStatus.PENDING_IQC,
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

// Phần dưới của bước ③ — xem lại thông tin phiếu sẽ tạo trước khi Lưu nháp/Xác nhận. Có 1 field suy từ fetch
// riêng (`businessPartnerQueryOptions`, lấy tên khách hàng để hiển thị — form state chỉ giữ `partnerId`),
// cùng cách CreateInventoryReceiptPurchaseConfirmSection.tsx fetch supplierQueryOptions.
export const CreateInventoryReceiptReturnConfirmSection = withForm({
  defaultValues: createInventoryReceiptReturnFormDefaultValues,
  props: { disabled: false },
  render: function Render({ form }) {
    const receiptDate = useField({ form, name: 'receiptDate' }).state.value;
    const assetType = useField({ form, name: 'assetType' }).state.value;
    const partnerId = useField({ form, name: 'partnerId' }).state.value;
    const reason = useField({ form, name: 'reason' }).state.value;
    const note = useField({ form, name: 'note' }).state.value;
    const requiresIqc = useField({ form, name: 'requiresIqc' }).state.value;

    const { data: partner } = useQuery({
      ...businessPartnerQueryOptions(partnerId),
      enabled: Boolean(partnerId),
    });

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
          <PreviewField label="Nguồn nhập" value="Nhập từ khách hàng" />
          <PreviewField
            label="Loại tài sản"
            value={
              inventoryReceiptAssetTypeLabels[
                assetType ?? InventoryReceiptAssetType.PARTNER
              ]
            }
          />
          <PreviewField
            label="Ngày nhập"
            value={
              receiptDate
                ? format(parseISO(receiptDate, { in: vnZone }), 'dd/MM/yyyy')
                : '—'
            }
          />
          <PreviewField
            label="Khách hàng cung cấp"
            value={partner?.name ?? '—'}
          />
          <PreviewField label="PO / Lý do" value={reason || '—'} />
          <PreviewField
            label="Yêu cầu QC (IQC)"
            value={requiresIqc ? 'Có' : 'Không'}
          />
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
          Phiếu sẽ ở trạng thái{' '}
          <strong className="font-medium text-foreground">
            {requiresIqc ? 'Chờ IQC' : 'Chờ nhập kho'}
          </strong>{' '}
          nếu bạn bấm Xác nhận — đổi lựa chọn "Yêu cầu QC" ở bước ① nếu muốn
          khác.
        </p>
      </div>
    );
  },
});
