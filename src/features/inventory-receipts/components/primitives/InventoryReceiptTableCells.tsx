import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { DisabledAction } from '@/components/shared/primitives/DisabledAction';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { RoutePermissionGate } from '@/components/shared/primitives/RoutePermissionGate';
import { Button, LinkButton } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { deleteInventoryReceipt } from '@/features/inventory-receipts/api/server-functions/delete-inventory-receipt.api';
import { useHasPermission } from '@/hooks/use-permissions';
import type { BusinessPartnerRef } from '@/lib/types/business-partner.type';
import type {
  InventoryReceipt,
  InventoryReceiptProductionOrderRef,
  InventoryReceiptPurchaseOrderRef,
  InventoryReceiptPurchaseRequestRef,
} from '@/lib/types/inventory-receipt.type';
import {
  InventoryReceiptStatus,
  ReceiptStockKind,
} from '@/lib/types/inventory-receipt.type';
import type { SupplierRef } from '@/lib/types/supplier.type';

export function SupplierLink({ supplier }: { supplier: SupplierRef }) {
  return (
    <Link
      to="/manage/suppliers/$supplierId"
      params={{ supplierId: supplier.id }}
      className="text-xs text-foreground hover:text-primary hover:underline"
    >
      {supplier.name}
    </Link>
  );
}

export function PurchaseOrderLinks({
  purchaseOrders,
}: {
  purchaseOrders: InventoryReceiptPurchaseOrderRef[];
}) {
  const canViewPurchaseOrder = useHasPermission('purchasing:read');

  if (!canViewPurchaseOrder) {
    return (
      <span className="flex flex-col gap-0.5">
        {purchaseOrders.map((purchaseOrder) => (
          <span key={purchaseOrder.id} className="font-mono text-xs">
            {purchaseOrder.code}
          </span>
        ))}
      </span>
    );
  }

  return (
    <span className="flex flex-col gap-0.5">
      {purchaseOrders.map((purchaseOrder) => (
        <Link
          key={purchaseOrder.id}
          to="/manage/purchase-orders/$purchaseOrderId"
          params={{ purchaseOrderId: purchaseOrder.id }}
          className="font-mono text-xs font-medium text-primary hover:underline"
        >
          {purchaseOrder.code}
        </Link>
      ))}
    </span>
  );
}

type InventoryReceiptSourceCellProps = {
  purchaseOrders: InventoryReceiptPurchaseOrderRef[];
  supplier: SupplierRef | null;
  partner: BusinessPartnerRef | null;
  purchaseRequest: InventoryReceiptPurchaseRequestRef | null;
  productionOrder: InventoryReceiptProductionOrderRef | null;
};

export function InventoryReceiptSourceCell({
  purchaseOrders,
  supplier,
  partner,
  purchaseRequest,
}: InventoryReceiptSourceCellProps) {
  if (purchaseOrders.length > 0) {
    return <PurchaseOrderLinks purchaseOrders={purchaseOrders} />;
  }

  if (supplier) {
    return <SupplierLink supplier={supplier} />;
  }

  if (partner) {
    return <span className="text-xs text-foreground">{partner.name}</span>;
  }

  if (purchaseRequest) {
    return (
      <span className="font-mono text-xs text-muted-foreground">
        {purchaseRequest.code}
      </span>
    );
  }

  return <span className="text-xs text-muted-foreground">—</span>;
}

type InventoryReceiptActionsCellProps = {
  receipt: InventoryReceipt;
};

export function InventoryReceiptActionsCell({
  receipt,
}: InventoryReceiptActionsCellProps) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const queryClient = useQueryClient();
  const deleteInventoryReceiptFn = useServerFn(deleteInventoryReceipt);

  const deleteMutation = useMutation({
    mutationFn: () =>
      deleteInventoryReceiptFn({
        data: { receiptId: receipt.id, stockKind: receipt.stockKind },
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['inventory-receipts'] }),
        queryClient.invalidateQueries({ queryKey: ['purchase-orders'] }),
      ]);
      setDeleteOpen(false);
    },
  });

  const isDraft = receipt.status === InventoryReceiptStatus.DRAFT;
  const isFinishedGoods = receipt.stockKind === ReceiptStockKind.FINISHED_GOODS;
  const detailRoute = isFinishedGoods
    ? '/manage/finished-goods-receipts/$inventoryReceiptId'
    : '/manage/inventory-receipts/$inventoryReceiptId';

  return (
    <>
      <div className="flex items-center justify-center gap-1.5">
        <RoutePermissionGate route={detailRoute}>
          <Tooltip>
            <TooltipTrigger
              render={
                <LinkButton
                  to={detailRoute}
                  params={{ inventoryReceiptId: receipt.id }}
                  variant="outline"
                  size="icon-sm"
                  aria-label="Xem chi tiết phiếu nhập kho"
                  className="text-muted-foreground hover:border-border hover:text-primary"
                >
                  <Eye className="size-3.5" />
                </LinkButton>
              }
            />
            <TooltipContent>Xem chi tiết</TooltipContent>
          </Tooltip>
        </RoutePermissionGate>

        {!isFinishedGoods &&
          (isDraft ? (
            <RoutePermissionGate route="/manage/inventory-receipts/$inventoryReceiptId/update">
              <Tooltip>
                <TooltipTrigger
                  render={
                    <LinkButton
                      to="/manage/inventory-receipts/$inventoryReceiptId/update"
                      params={{ inventoryReceiptId: receipt.id }}
                      variant="outline"
                      size="icon-sm"
                      aria-label="Chỉnh sửa phiếu"
                      className="text-muted-foreground hover:border-border hover:text-primary"
                    >
                      <Pencil className="size-3.5" />
                    </LinkButton>
                  }
                />
                <TooltipContent>Chỉnh sửa</TooltipContent>
              </Tooltip>
            </RoutePermissionGate>
          ) : (
            <DisabledAction
              label="Chỉnh sửa"
              hint="chỉ sửa được khi phiếu ở trạng thái Nháp"
            >
              <Pencil className="size-3.5" />
            </DisabledAction>
          ))}

        {isDraft ? (
          <PermissionGate
            permission={
              receipt.stockKind === ReceiptStockKind.FINISHED_GOODS
                ? 'finished-goods-receipts:delete'
                : 'inventory:delete'
            }
          >
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    aria-label="Xóa phiếu"
                    className="text-muted-foreground hover:border-destructive/30 hover:text-destructive"
                    onClick={() => setDeleteOpen(true)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                }
              />
              <TooltipContent>Xóa phiếu</TooltipContent>
            </Tooltip>
          </PermissionGate>
        ) : (
          <DisabledAction
            label="Xóa phiếu"
            hint="chỉ xóa được khi phiếu ở trạng thái Nháp"
          >
            <Trash2 className="size-3.5" />
          </DisabledAction>
        )}
      </div>

      <Dialog
        open={deleteOpen}
        onOpenChange={(next) => {
          setDeleteOpen(next);
          if (next) deleteMutation.reset();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xóa phiếu nhập kho</DialogTitle>
            <DialogDescription>
              Bạn chắc chắn muốn xóa phiếu nhập kho{' '}
              <span className="font-mono font-medium text-foreground">
                {receipt.code}
              </span>
              ? Hành động này không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>
          {deleteMutation.error && (
            <p className="text-sm text-destructive">
              {deleteMutation.error.message}
            </p>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteOpen(false)}
              disabled={deleteMutation.isPending}
            >
              Hủy
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'Đang xóa…' : 'Xóa phiếu'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
