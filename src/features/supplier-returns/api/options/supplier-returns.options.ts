import { queryOptions } from '@tanstack/react-query';

import { getSupplierReturns } from '@/features/supplier-returns/api/server-functions/get-supplier-returns.api';
import type { SupplierReturnsSearchSchema } from '@/features/supplier-returns/schemas/supplier-returns-search.schema';

export const supplierReturnsQueryOptions = (
  search: SupplierReturnsSearchSchema,
) =>
  queryOptions({
    queryKey: ['supplier-returns', 'list', search],
    // Fast-moving tier (see src/router.tsx): status is synced by other users' IQC/return actions, so always revalidate on mount.
    staleTime: 0,
    queryFn: () => getSupplierReturns({ data: search }),
  });
