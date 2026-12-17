import { queryOptions } from '@tanstack/react-query';

import { getItemOptions } from '@/features/products/api/server-functions/get-item-options.api';

type ItemOptionsFilter = {
  q: string;
  type?: 'FG' | 'SUPPLY';
};

// Purpose-built dropdown endpoint (GET /api/items/options) — the FG/SUPPLY pickers of orders,
// inventory receipts and the BOM's "Thêm sản phẩm". The backend always filters ACTIVE and has no
// `status` param. Returns `{id, code, revision, name}` (ItemRef), not the full `Item` — see
// order-item-options.options.ts for a picker that needs more.
export const itemOptionsQueryOptions = (filter: ItemOptionsFilter) =>
  queryOptions({
    queryKey: ['items', 'options', filter],
    queryFn: () => getItemOptions({ data: filter }),
    staleTime: 5 * 60_000,
  });
