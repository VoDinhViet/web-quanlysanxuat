import { queryOptions } from '@tanstack/react-query';

import { getSupplies } from '@/features/supplies/api/server-functions/get-supplies.api';
import type { SuppliesSearchSchema } from '@/features/supplies/schemas/supplies-search.schema';

// `limit` loosened to a plain number here rather than reusing the route's own literal 10|20|50
// union — that union is `/manage/supplies`'s own `validateSearch` contract (matching
// Pagination's pageSizeOptions), not a wire constraint (get-supplies.api.ts's own schema
// already accepts any `limit >= 1`, same reasoning as its "broader than any single caller's own
// search schema" comment). A caller with no page-size selector — the "Thêm vật tư" dialog picker,
// SuppliesPickerTable.tsx — needs a shorter fixed page (6) than the route ever offers.
type SuppliesQuery = Omit<SuppliesSearchSchema, 'limit'> & {
  limit: number;
  // Kèm `onHand` (tồn thực tế) trên từng vật tư — chỉ các bộ chọn cần hiện tồn mới bật.
  withOnHand?: boolean;
};

export const suppliesQueryOptions = (search: SuppliesQuery) =>
  queryOptions({
    queryKey: ['supplies', 'list', search],
    queryFn: () => getSupplies({ data: search }),
  });
