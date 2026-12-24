import { Notes } from '@solar-icons/react';
import { Link } from '@tanstack/react-router';

import { useHasPermission } from '@/hooks/use-permissions';
import type {
  PurchaseChainNoteItem,
  PurchaseChainNotes,
} from '@/lib/types/purchase-chain-notes.type';

type RelatedNotesCardProps = {
  data: PurchaseChainNotes;
  excludeId?: string;
};

type Group = {
  key: string;
  label: string;
  items: PurchaseChainNoteItem[];
  toRoute: string;
  paramName: string;
  canOpen: boolean;
};

export function RelatedNotesCard({ data, excludeId }: RelatedNotesCardProps) {
  const canViewPurchaseRequest = useHasPermission('purchase-requests:read');
  const canViewPurchaseOrder = useHasPermission('purchasing:read');
  const canViewInventoryReceipt = useHasPermission('inventory:read');

  const groups: Group[] = [
    {
      key: 'purchaseRequests',
      label: 'Đề xuất mua hàng',
      items: data.purchaseRequests,
      toRoute: '/manage/purchase-requests/$purchaseRequestId',
      paramName: 'purchaseRequestId',
      canOpen: canViewPurchaseRequest,
    },
    {
      key: 'purchaseOrders',
      label: 'Đơn đặt hàng NCC',
      items: data.purchaseOrders,
      toRoute: '/manage/purchase-orders/$purchaseOrderId',
      paramName: 'purchaseOrderId',
      canOpen: canViewPurchaseOrder,
    },
    {
      key: 'inventoryReceipts',
      label: 'Phiếu nhập kho',
      items: data.inventoryReceipts,
      toRoute: '/manage/inventory-receipts/$inventoryReceiptId',
      paramName: 'inventoryReceiptId',
      canOpen: canViewInventoryReceipt,
    },
  ]
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => item.id !== excludeId),
    }))
    .filter((group) => group.items.length > 0);

  if (groups.length === 0) {
    return null;
  }

  return (
    <section className="overflow-hidden rounded-lg bg-card shadow-card">
      <div className="flex items-center gap-2 border-b border-border/60 px-4 py-3.5 font-heading text-base font-medium tracking-tight text-foreground sm:px-5">
        <Notes className="size-4 text-muted-foreground" />
        Ghi chú liên quan
      </div>
      <div className="divide-y divide-border/60">
        {groups.map((group) => (
          <div key={group.key} className="px-4 py-3 sm:px-5">
            <p className="mb-2 text-xs font-medium text-muted-foreground">
              {group.label}
            </p>
            <ul className="flex flex-col gap-2">
              {group.items.map((item) => (
                <li key={item.id} className="flex flex-col gap-0.5">
                  {group.canOpen && (
                    <Link
                      to={group.toRoute}
                      params={{ [group.paramName]: item.id }}
                      className="font-mono text-sm font-medium text-primary hover:underline"
                    >
                      {item.code}
                    </Link>
                  )}
                  {!group.canOpen && (
                    <span className="font-mono text-sm font-medium">
                      {item.code}
                    </span>
                  )}
                  <p className="text-xs text-muted-foreground italic">
                    {item.note ?? 'Chưa có ghi chú'}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
