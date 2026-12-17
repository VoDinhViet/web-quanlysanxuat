import { useSuspenseQuery } from '@tanstack/react-query';
import { useParams } from '@tanstack/react-router';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';
import { Surface } from '@/components/shared/layouts/Surface';
import { purchaseRequestQueryOptions } from '@/features/purchase-requests/api/options';
import { PurchaseRequestArchiveBlockedHint } from '@/features/purchase-requests/components/composites/PurchaseRequestArchiveBlockedHint';
import { PurchaseRequestArchiveNotice } from '@/features/purchase-requests/components/composites/PurchaseRequestArchiveNotice';
import { PurchaseRequestRejectionNotice } from '@/features/purchase-requests/components/composites/PurchaseRequestRejectionNotice';
import { PurchaseRequestRelatedNotesCard } from '@/features/purchase-requests/components/composites/PurchaseRequestRelatedNotesCard';
import { PurchaseRequestDetailHeader } from '@/features/purchase-requests/components/layouts/PurchaseRequestDetailHeader';
import { PurchaseRequestItemsSection } from '@/features/purchase-requests/components/sections/PurchaseRequestItemsSection';
import { useHasPermission } from '@/hooks/use-permissions';

export function PurchaseRequestDetailPage() {
  const { purchaseRequestId } = useParams({
    from: '/(authed)/manage_/purchase-requests_/$purchaseRequestId',
  });

  const { data: purchaseRequest } = useSuspenseQuery(
    purchaseRequestQueryOptions(purchaseRequestId),
  );

  // SL đề xuất/Ghi chú/Xóa dòng đều ghi thật xuống backend giờ — mỗi cell tự chứa mutation riêng
  // và tự invalidate ["purchase-requests"] khi thành công, nên trang không cần giữ bản sao `rows`
  // trong state nữa: đọc thẳng `purchaseRequest.items`, refetch sau invalidate tự resync mọi cột (kể cả 4
  // số tính sống bomDemand/onHand/available/fromStock). `editable` cho phép cả REJECTED — đó là
  // cách duy nhất thoát khỏi REJECTED (sửa/xóa 1 dòng tự đưa status về DRAFT), không chỉ DRAFT.
  const canUpdate = useHasPermission('purchase-requests:update');

  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Chi tiết đề xuất mua hàng"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Quản lý mua hàng' },
          { label: 'Đề xuất mua hàng', href: '/manage/purchase-requests' },
          { label: purchaseRequest.code },
        ]}
      />

      <div className="flex w-full flex-col gap-4 p-4 sm:p-5 lg:p-6">
        <PurchaseRequestRejectionNotice purchaseRequest={purchaseRequest} />
        <PurchaseRequestArchiveNotice purchaseRequest={purchaseRequest} />
        <PurchaseRequestArchiveBlockedHint purchaseRequest={purchaseRequest} />

        {/* Flex, not a fixed 320px grid track: the sidebar only holds the related-notes card, which
            renders nothing when the chain has no other notes — `empty:hidden` then lets the main
            column take the full width instead of leaving a blank strip. */}
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start">
          <Surface className="min-w-0 flex-1">
            <PurchaseRequestDetailHeader
              purchaseRequest={purchaseRequest}
              itemCount={purchaseRequest.items.length}
            />
            <PurchaseRequestItemsSection
              purchaseRequest={purchaseRequest}
              canUpdate={canUpdate && purchaseRequest.archivedAt === null}
            />
          </Surface>

          <div className="flex flex-col gap-4 empty:hidden xl:w-80 xl:shrink-0">
            <PurchaseRequestRelatedNotesCard
              purchaseRequestId={purchaseRequest.id}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
