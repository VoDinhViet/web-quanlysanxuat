import { useQuery } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { TableQueryError } from '@/components/shared/primitives/TableQueryError';
import { TableQueryLoading } from '@/components/shared/primitives/TableQueryLoading';
import { itemIssuesQueryOptions } from '@/features/products/api/options';
import { ProductIssuesTable } from '@/features/products/components/composites/ProductIssuesTable';
import { ProductIssuesTableFilter } from '@/features/products/components/sections/ProductIssuesTableFilter';
import type { Item } from '@/lib/types/item.type';

type ProductIssuesTabProps = {
  product: Item;
};

const defaultPage = 1;
const defaultLimit = 10;

export function ProductIssuesTab({ product }: ProductIssuesTabProps) {
  const search = useSearch({ from: '/(authed)/manage_/products_/$productId' });
  const navigate = useNavigate({ from: '/manage/products/$productId' });

  const page = search.page ?? defaultPage;
  const limit = search.limit ?? defaultLimit;

  const suppliesQuery = useQuery(
    itemIssuesQueryOptions(product.id, { page, limit, q: search.q }),
  );

  const handleSearchChange = (q: string | undefined) => {
    void navigate({
      search: (prev) => ({ ...prev, q, page: defaultPage }),
      replace: true,
    });
  };

  return (
    <div className="flex min-w-0 flex-col">
      <ProductIssuesTableFilter
        q={search.q}
        unitName={product.unit.name}
        onSearchChange={handleSearchChange}
      />

      {suppliesQuery.isPending ? (
        <TableQueryLoading rows={limit} />
      ) : suppliesQuery.isError ? (
        <TableQueryError
          error={suppliesQuery.error.message}
          onRetry={() => void suppliesQuery.refetch()}
        />
      ) : (
        <ProductIssuesTable
          rows={suppliesQuery.data.data}
          hasFilters={search.q !== undefined}
          pagination={suppliesQuery.data.pagination}
          isPending={suppliesQuery.isFetching}
        />
      )}
    </div>
  );
}
