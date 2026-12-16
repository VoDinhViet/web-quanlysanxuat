import { queryOptions } from '@tanstack/react-query';

import { getBomSupplies } from '@/features/products/api/server-functions/get-bom-supplies.api';

type BomSuppliesQuery = {
  page: number;
  limit: number;
  q?: string;
};

// Nested under `["items", "detail", productId, "bom", ...]` như `itemBomQueryOptions` — mọi
// mutation vật tư (`useProductBom`) đang `invalidateQueries({ queryKey: ["items"] })`, vẫn phủ
// được query này nhờ khớp tiền tố, không cần sửa thêm chỗ đó. Phân trang/tìm kiếm thật ở BE (không
// lọc client-side từ cây đầy đủ) — xem BomItemSuppliesTable.tsx.
export const bomItemSuppliesQueryOptions = (
  productId: string,
  bomItemId: string,
  query: BomSuppliesQuery,
) =>
  queryOptions({
    queryKey: [
      'items',
      'detail',
      productId,
      'bom',
      bomItemId,
      'supplies',
      query,
    ],
    queryFn: () =>
      getBomSupplies({ data: { itemId: productId, bomItemId, ...query } }),
  });
