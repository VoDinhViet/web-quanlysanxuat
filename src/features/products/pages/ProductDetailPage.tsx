import { revalidateLogic } from '@tanstack/react-form';
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query';
import { useNavigate, useParams, useSearch } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import type { Key } from 'react-aria-components';
import { toast } from 'sonner';
import { PageTitleBar } from '@/components/shared/layouts/PageTitleBar';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { itemQueryOptions } from '@/features/products/api/options';
import { updateItem } from '@/features/products/api/server-functions/update-item.api';
import { ProductDetailHeader } from '@/features/products/components/layouts/ProductDetailHeader';
import { ProductDetailSidebar } from '@/features/products/components/layouts/ProductDetailSidebar';
import { ProductBomTab } from '@/features/products/components/sections/ProductBomTab';
import { ProductInfoTab } from '@/features/products/components/sections/ProductInfoTab';
import { ProductIssuesTab } from '@/features/products/components/sections/ProductIssuesTab';
import { ProductUsedInTab } from '@/features/products/components/sections/ProductUsedInTab';
import { productDetailTabSchema } from '@/features/products/schemas/product-detail-search.schema';
import type { UpdateProductSchema } from '@/features/products/schemas/update-product.schema';
import { updateProductSchema } from '@/features/products/schemas/update-product.schema';
import { useAppForm } from '@/hooks/use-app-form';
import type { Item } from '@/lib/types/item.type';
import { hasPendingUploads } from '@/lib/upload-file';
import { buildSelectOption, cn } from '@/lib/utils';

// Item → raw form values: nullable relations/text become "", the nested
// unit/partner refs collapse to their id for the selects.
function getProductDefaultValues(product: Item): UpdateProductSchema {
  return {
    itemId: product.id,
    code: product.code,
    revision: product.revision,
    name: product.name,
    unitId: product.unit.id,
    partnerId: product.partner?.id ?? '',
    image: product.image,
    files: product.files.map((itemFile) => itemFile.file),
    status: product.status,
    note: product.note ?? '',
  };
}

export function ProductDetailPage() {
  const { productId } = useParams({
    from: '/(authed)/manage_/products_/$productId',
  });
  const { tab } = useSearch({ from: '/(authed)/manage_/products_/$productId' });
  const navigate = useNavigate({ from: '/manage/products/$productId' });
  const queryClient = useQueryClient();
  const updateItemFn = useServerFn(updateItem);

  const { data: product } = useSuspenseQuery(itemQueryOptions(productId));

  const { mutateAsync: update, isPending } = useMutation({
    mutationFn: (value: UpdateProductSchema) => updateItemFn({ data: value }),
    // Stay on the page: this is a multi-tab authoring screen, so saving one tab
    // is no reason to navigate away.
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['items'] });
      toast.success('Đã lưu thông tin sản phẩm');
    },
    onError: (error) => toast.error(error.message),
  });

  const form = useAppForm({
    defaultValues: getProductDefaultValues(product),
    validationLogic: revalidateLogic(),
    validators: { onDynamic: updateProductSchema },
    onSubmit: ({ value }) => update(value).catch(() => undefined),
  });

  // RAC's onSelectionChange returns a `Key` (string | number); safeParse narrows it back
  // without a cast, and an unrecognised value simply doesn't navigate.
  const handleTabChange = (key: Key) => {
    const nextTab = productDetailTabSchema.safeParse(String(key));

    if (nextTab.success) {
      void navigate({ search: { tab: nextTab.data } });
    }
  };

  return (
    <main className="min-h-svh bg-background text-foreground">
      <PageTitleBar
        title="Chi tiết sản phẩm"
        breadcrumbs={[
          { label: 'Bảng điều khiển', href: '/manage' },
          { label: 'Sản phẩm', href: '/manage/products' },
          { label: `${product.code} · ${product.revision}` },
        ]}
      />

      <div className="flex w-full flex-col gap-4 p-4 sm:p-5 lg:p-6">
        {/* One continuous panel like the list page: header, tab strip, content
            and sidebar are separated by rules rather than by gaps. */}
        <section className="overflow-hidden rounded-lg bg-card shadow-card">
          <Tabs value={tab} onValueChange={handleTabChange} className="gap-0">
            <ProductDetailHeader
              product={product}
              activeTab={tab}
              isSaving={isPending}
              onSave={() => {
                if (form.state.isSubmitting || hasPendingUploads()) return;
                void form.handleSubmit();
              }}
            />

            {/* `minmax(0,1fr)` (not `1fr`) so a wide table scrolls inside its own
                column instead of blowing the grid out horizontally. The "boms"
                tab's grouped BOM table runs wide, so it drops the sidebar column
                and takes the full width. */}
            <div
              className={cn(
                'grid grid-cols-1',
                tab !== 'boms' &&
                  'xl:grid-cols-[minmax(0,1fr)_340px] 2xl:grid-cols-[minmax(0,1fr)_380px]',
              )}
            >
              <div className="min-w-0">
                {/* keepMounted: Base UI unmounts inactive panels by default, which
                  would discard unsaved form state on every tab switch. Kept mounted
                  but inactive still gets `data-hidden` as the CSS hook that actually
                  hides it. */}
                <TabsContent
                  value="info"
                  keepMounted
                  className="m-0 outline-none data-hidden:hidden"
                >
                  <ProductInfoTab
                    form={form}
                    isSaving={isPending}
                    selectedPartner={buildSelectOption(product.partner)}
                  />
                </TabsContent>

                <TabsContent value="boms" className="m-0 outline-none">
                  <ProductBomTab product={product} />
                </TabsContent>

                <TabsContent value="supplies" className="m-0 outline-none">
                  <ProductIssuesTab product={product} />
                </TabsContent>

                <TabsContent value="used-in" className="m-0 outline-none">
                  <ProductUsedInTab product={product} />
                </TabsContent>
              </div>

              {/* A grid item stretches by default, so the rule runs the full
                  height of the row instead of stopping at the content. */}
              {tab !== 'boms' ? (
                <aside className="min-w-0 border-t border-border xl:border-t-0 xl:border-l">
                  <ProductDetailSidebar product={product} />
                </aside>
              ) : null}
            </div>
          </Tabs>
        </section>
      </div>
    </main>
  );
}
