import { UpdateInventoryReceiptManualItemsSection } from '@/features/inventory-receipts/components/sections/UpdateInventoryReceiptManualItemsSection';
import { UpdateInventoryReceiptPurchaseOrderItemsSection } from '@/features/inventory-receipts/components/sections/UpdateInventoryReceiptPurchaseOrderItemsSection';
import { updateInventoryReceiptFormDefaultValues } from '@/features/inventory-receipts/schemas/update-inventory-receipt.schema';
import { withForm } from '@/hooks/use-app-form';
import type { InventoryReceiptPurchaseOrderRef } from '@/lib/types/inventory-receipt.type';

// Bản update của InventoryReceiptItemsSection.tsx (dispatcher theo phiếu có/không có PO).
export const UpdateInventoryReceiptItemsSection = withForm({
  defaultValues: updateInventoryReceiptFormDefaultValues,
  props: {
    disabled: false,
    purchaseOrders: [] as InventoryReceiptPurchaseOrderRef[],
  },
  render: function Render({ form, disabled, purchaseOrders }) {
    return purchaseOrders.length > 0 ? (
      <UpdateInventoryReceiptPurchaseOrderItemsSection
        form={form}
        disabled={disabled}
        purchaseOrders={purchaseOrders}
      />
    ) : (
      <UpdateInventoryReceiptManualItemsSection
        form={form}
        disabled={disabled}
      />
    );
  },
});
