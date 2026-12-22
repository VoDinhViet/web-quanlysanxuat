import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { format, parseISO } from 'date-fns';

import { Surface } from '@/components/shared/layouts/Surface';
import { PermissionGate } from '@/components/shared/primitives/PermissionGate';
import { Badge } from '@/components/ui/badge';
import { LinkButton } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { inventoryReceiptsQueryOptions } from '@/features/inventory-receipts/api';
import { vnZone } from '@/lib/time';
import {
  inventoryReceiptStatusLabels,
  ReceiptBillingStatus,
  ReceiptStockKind,
  receiptBillingStatusLabels,
} from '@/lib/types/inventory-receipt.type';

type PurchaseOrderReceiptsCardProps = {
  purchaseOrderId: string;
  supplierId: string;
};

export function PurchaseOrderReceiptsCard({
  purchaseOrderId,
  supplierId,
}: PurchaseOrderReceiptsCardProps) {
  const { data } = useQuery(
    inventoryReceiptsQueryOptions(
      { page: 1, limit: 50, purchaseOrderId },
      ReceiptStockKind.MATERIAL,
    ),
  );

  if (!data || data.data.length === 0) {
    return null;
  }

  const unbilledReceiptIds = data.data
    .filter(
      ({ billingStatus }) =>
        billingStatus === ReceiptBillingStatus.UNBILLED ||
        billingStatus === ReceiptBillingStatus.PARTIALLY_BILLED,
    )
    .map((inventoryReceipt) => inventoryReceipt.id);

  return (
    <Surface>
      <div className="flex items-center justify-between gap-4 border-b border-border bg-muted/30 px-4 py-3 sm:px-5">
        <h3 className="text-xs font-medium tracking-wide text-foreground uppercase">
          Phiếu nhập
        </h3>
        {unbilledReceiptIds.length > 0 && (
          <PermissionGate permission="purchasing:create">
            <LinkButton
              to="/manage/payment-requests/create"
              search={{ supplierId, receiptIds: unbilledReceiptIds }}
              variant="outline"
              size="sm"
              className="text-xs"
            >
              Tạo YCTT
            </LinkButton>
          </PermissionGate>
        )}
      </div>
      <Table aria-label="Phiếu nhập của đơn đặt hàng">
        <TableHeader>
          <TableRow>
            <TableHead className="px-4 text-xs sm:px-5">Mã phiếu</TableHead>
            <TableHead className="text-xs">Ngày nhập</TableHead>
            <TableHead className="text-xs">Trạng thái</TableHead>
            <TableHead className="text-xs">Thanh toán</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.data.map((inventoryReceipt) => (
            <TableRow key={inventoryReceipt.id}>
              <TableCell className="px-4 sm:px-5">
                <Link
                  to="/manage/inventory-receipts/$inventoryReceiptId"
                  params={{ inventoryReceiptId: inventoryReceipt.id }}
                  className="font-mono text-xs font-medium text-primary hover:underline"
                >
                  {inventoryReceipt.code}
                </Link>
              </TableCell>
              <TableCell className="text-xs">
                {format(
                  parseISO(inventoryReceipt.receiptDate, { in: vnZone }),
                  'dd/MM/yyyy',
                )}
              </TableCell>
              <TableCell>
                <Badge variant="outline">
                  {inventoryReceiptStatusLabels[inventoryReceipt.status]}
                </Badge>
              </TableCell>
              <TableCell className="text-xs">
                {inventoryReceipt.billingStatus
                  ? receiptBillingStatusLabels[inventoryReceipt.billingStatus]
                  : '—'}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Surface>
  );
}
