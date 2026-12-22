import { useSuspenseQuery } from '@tanstack/react-query';
import { useParams } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';
import { Surface } from '@/components/shared/layouts/Surface';
import { purchaseOrderQueryOptions } from '@/features/purchase-orders/api/options';
import { PurchaseOrderCancellationNotice } from '@/features/purchase-orders/components/composites/PurchaseOrderCancellationNotice';
import { PurchaseOrderClosureNotice } from '@/features/purchase-orders/components/composites/PurchaseOrderClosureNotice';
import { PurchaseOrderDetailTimelineCard } from '@/features/purchase-orders/components/composites/PurchaseOrderDetailTimelineCard';
import { PurchaseOrderReceiptsCard } from '@/features/purchase-orders/components/composites/PurchaseOrderReceiptsCard';
import { PurchaseOrderRelatedNotesCard } from '@/features/purchase-orders/components/composites/PurchaseOrderRelatedNotesCard';
import { PurchaseOrderStatusLegend } from '@/features/purchase-orders/components/composites/PurchaseOrderStatusLegend';
import { PurchaseOrderSummaryCard } from '@/features/purchase-orders/components/composites/PurchaseOrderSummaryCard';
import { PurchaseOrderDetailHeader } from '@/features/purchase-orders/components/layouts/PurchaseOrderDetailHeader';
import { PurchaseOrderCostsSection } from '@/features/purchase-orders/components/sections/PurchaseOrderCostsSection';
import { PurchaseOrderItemsSection } from '@/features/purchase-orders/components/sections/PurchaseOrderItemsSection';
import { useHasPermission } from '@/hooks/use-permissions';
import { PurchaseOrderStatus } from '@/lib/types/purchase-order.type';

export function PurchaseOrderDetailPage() {
  const { purchaseOrderId } = useParams({
    from: '/(authed)/manage_/purchase-orders_/$purchaseOrderId',
  });

  const { data: purchaseOrder } = useSuspenseQuery(
    purchaseOrderQueryOptions(purchaseOrderId),
  );

  // Phần đầu (người phụ trách, điều khoản thanh toán, ngày giao dự kiến, ghi chú) và chi phí (VAT,
  // chi phí khác) chỉ sửa được khi PO còn chờ xác nhận: BE bắt các trường này trước khi xác nhận đặt
  // hàng. Vật tư (SL đặt, đơn giá) vẫn chỉ xem.
  const orderInfoEditable =
    useHasPermission('purchasing:update') &&
    purchaseOrder.status === PurchaseOrderStatus.PENDING_CONFIRMATION;
  // Tạm ứng NCC sửa được cả khi PO đã đặt (tới khi khoản tạm ứng đã chi — BE chặn bằng E284).
  const advancePaymentEditable =
    useHasPermission('purchasing:update') &&
    purchaseOrder.status !== PurchaseOrderStatus.CANCELLED;

  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Chi tiết đơn đặt hàng NCC"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Quản lý mua hàng' },
          { label: 'Đơn đặt hàng NCC (PO)', href: '/manage/purchase-orders' },
          { label: purchaseOrder.code },
        ]}
      />

      <div className="flex w-full flex-col gap-4 p-4 sm:p-5 lg:p-6">
        <PurchaseOrderCancellationNotice purchaseOrder={purchaseOrder} />
        <PurchaseOrderClosureNotice purchaseOrder={purchaseOrder} />

        {/* minmax(0,1fr) keeps the header grid from blowing the row out horizontally. */}
        <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
          <Surface>
            <PurchaseOrderDetailHeader
              purchaseOrder={purchaseOrder}
              editable={orderInfoEditable}
            />
          </Surface>
          <PurchaseOrderSummaryCard purchaseOrder={purchaseOrder} />
        </div>

        <PurchaseOrderItemsSection
          purchaseOrder={purchaseOrder}
          editable={orderInfoEditable}
        >
          <PurchaseOrderCostsSection
            key={purchaseOrder.updatedAt}
            purchaseOrder={purchaseOrder}
            editable={orderInfoEditable}
            advancePaymentEditable={advancePaymentEditable}
          />
        </PurchaseOrderItemsSection>

        <PurchaseOrderReceiptsCard
          purchaseOrderId={purchaseOrder.id}
          supplierId={purchaseOrder.supplier.id}
        />

        <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
          <PurchaseOrderDetailTimelineCard purchaseOrder={purchaseOrder} />
          <PurchaseOrderRelatedNotesCard purchaseOrderId={purchaseOrder.id} />
          <PurchaseOrderStatusLegend />
        </div>
      </div>
    </main>
  );
}
