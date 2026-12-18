import { revalidateLogic } from '@tanstack/react-form';
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query';
import { useParams } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { toast } from 'sonner';

import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';
import {
  productionOrderLogsQueryOptions,
  productionOrderQueryOptions,
} from '@/features/production-orders/api/options';
import { updateProductionOrder } from '@/features/production-orders/api/server-functions/update-production-order.api';
import { ProductionOrderDetailSummaryCard } from '@/features/production-orders/components/composites/ProductionOrderDetailSummaryCard';
import { ProductionOrderItemsCard } from '@/features/production-orders/components/composites/ProductionOrderItemsCard';
import { ProductionOrderLogsCard } from '@/features/production-orders/components/composites/ProductionOrderLogsCard';
import { ProductionOrderNgAllowanceCard } from '@/features/production-orders/components/composites/ProductionOrderNgAllowanceCard';
import { ProductionOrderSignedFileCard } from '@/features/production-orders/components/composites/ProductionOrderSignedFileCard';
import {
  getChangedProductionItems,
  toAcceptedNgFormValues,
} from '@/features/production-orders/constants/production-order-decision';
import type { UpdateProductionOrderSchema } from '@/features/production-orders/schemas/update-production-order.schema';
import { updateProductionOrderSchema } from '@/features/production-orders/schemas/update-production-order.schema';
import { useAppForm } from '@/hooks/use-app-form';
import type { ProductionOrderDetail } from '@/lib/types/production-order.type';

function getProductionOrderDefaultValues(
  production: ProductionOrderDetail,
): UpdateProductionOrderSchema {
  return {
    productionOrderId: production.id,
    items: production.items.map((item) => ({
      orderItemId: item.orderItemId,
      quantity: item.quantity,
      ...toAcceptedNgFormValues(item),
    })),
  };
}

export function ProductionOrderDetailPage() {
  const { productionOrderId } = useParams({
    from: '/(authed)/manage_/production-orders_/$productionOrderId',
  });

  const { data: production } = useSuspenseQuery(
    productionOrderQueryOptions(productionOrderId),
  );

  // Client-driven, not loader-prefetched beyond page 1 — this is a secondary section on a page
  // that otherwise has no pagination state, so switching pages doesn't touch the URL.
  // `keepPreviousData` avoids a loading flash when flipping pages.
  const [logsPage, setLogsPage] = useState(1);
  const logsQuery = useQuery({
    ...productionOrderLogsQueryOptions(productionOrderId, logsPage),
    placeholderData: keepPreviousData,
  });

  const queryClient = useQueryClient();
  const updateProductionOrderFn = useServerFn(updateProductionOrder);

  const { mutateAsync: update, isPending } = useMutation({
    mutationFn: (value: UpdateProductionOrderSchema) =>
      updateProductionOrderFn({ data: value }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['production-orders'] });
      toast.success('Đã lưu số lượng sản xuất');
    },
    onError: (error) => toast.error(error.message),
  });

  const form = useAppForm({
    defaultValues: getProductionOrderDefaultValues(production),
    validationLogic: revalidateLogic(),
    validators: { onDynamic: updateProductionOrderSchema },
    // Chỉ gửi dòng đã đổi — PATCH của backend là partial, dòng không gửi giữ nguyên giá trị đã
    // lưu.
    onSubmit: ({ value }) =>
      update({
        ...value,
        items: getChangedProductionItems(value, production),
      }).catch(() => undefined),
  });

  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Chi tiết lệnh sản xuất"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Lệnh sản xuất (LSX)', href: '/manage/production-orders' },
          { label: production.order.code },
        ]}
      />

      <div className="flex w-full flex-col gap-4 p-4 sm:p-5 lg:p-6">
        <form.Subscribe
          selector={(state) =>
            getChangedProductionItems(state.values, production).length > 0
          }
        >
          {(hasUnsavedChanges) => (
            <ProductionOrderDetailSummaryCard
              production={production}
              hasUnsavedChanges={hasUnsavedChanges}
              isSaving={isPending}
              onSave={() => {
                if (form.state.isSubmitting) return;
                void form.handleSubmit();
              }}
            />
          )}
        </form.Subscribe>

        <section className="overflow-hidden rounded-lg bg-card shadow-card">
          <ProductionOrderItemsCard
            form={form}
            production={production}
            isSaving={isPending}
          />
        </section>

        {!production.usesNgThreshold && (
          <ProductionOrderNgAllowanceCard
            key={production.id}
            production={production}
          />
        )}

        <ProductionOrderSignedFileCard
          key={production.id}
          production={production}
        />

        <ProductionOrderLogsCard
          logs={logsQuery.data?.data ?? []}
          pagination={logsQuery.data?.pagination}
          onPageChange={setLogsPage}
          isPending={logsQuery.isPending}
          isFetching={logsQuery.isFetching}
        />
      </div>
    </main>
  );
}
