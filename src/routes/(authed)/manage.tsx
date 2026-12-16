import { noop } from '@tanstack/react-query';
import { createFileRoute, redirect } from '@tanstack/react-router';
import { upcomingDeliveriesQueryOptions } from '@/features/manage/hooks/use-upcoming-deliveries';
import { ManagePage } from '@/features/manage/pages/ManagePage';
import { manageSearchSchema } from '@/features/manage/schemas/manage-search.schema';
import {
  jobDueDateQueryOptions,
  outsourcingOrderDueDateQueryOptions,
  productionProgressQueryOptions,
  qcPassRateQueryOptions,
  reportAlertsQueryOptions,
  reportStatsQueryOptions,
} from '@/features/reports/api';
import { hasPermission } from '@/lib/permissions';
import { firstReadableRoute } from '@/lib/route-permissions';

export const Route = createFileRoute('/(authed)/manage')({
  validateSearch: manageSearchSchema,
  // Loader không chặn route nên server render skeleton, còn client hydrate đã có dữ liệu (dehydrate
  // sau đó) → lệch hydration (#418). Chỉ render component ở client.
  ssr: 'data-only',
  // The dashboard is reports; a user without `reports:read` lands on the first page they can read.
  beforeLoad: ({ context }) => {
    if (hasPermission(context.permissions, 'reports:read')) {
      return;
    }
    const href = firstReadableRoute(context.permissions);
    if (href) {
      throw redirect({ href });
    }
  },
  // No loaderDeps: đổi khoảng ngày ở "Tiến độ sản xuất" không được re-trigger loader này (nó
  // fire-and-forget prefetch 7 widget — chạy lại sẽ làm trắng cả trang). `location.search` đã
  // được router validate ở runtime nhưng LoaderFnContext gõ kiểu `{}` (do không có loaderDeps) —
  // parse lại là cách lấy đúng type mà không cần `as` — theo đúng pattern SuppliesPage.
  //
  // Fire-and-forget, không chặn route — mọi widget dashboard tự `useQuery` với skeleton/lỗi
  // riêng (như ManageStatCards đã làm), trang không đợi toàn bộ load xong mới hiện. Mỗi query ở
  // đây được các hook tương ứng (src/features/manage/hooks/) export lại nguyên bản — không tự
  // tính tham số ở loader, để không bao giờ lệch query key với hook thật sự đọc dữ liệu.
  loader: ({ context, location }) => {
    void context.queryClient.query(reportStatsQueryOptions()).catch(noop);
    void context.queryClient.query(reportAlertsQueryOptions()).catch(noop);
    void context.queryClient
      .query(
        productionProgressQueryOptions(
          manageSearchSchema.parse(location.search),
        ),
      )
      .catch(noop);
    void context.queryClient
      .query(upcomingDeliveriesQueryOptions())
      .catch(noop);
    void context.queryClient
      .query(outsourcingOrderDueDateQueryOptions())
      .catch(noop);
    void context.queryClient.query(jobDueDateQueryOptions()).catch(noop);
    void context.queryClient.query(qcPassRateQueryOptions()).catch(noop);
  },
  component: ManagePage,
});
