import { queryOptions } from '@tanstack/react-query';

import { getSupplierReturn } from '@/features/supplier-returns/api/server-functions/get-supplier-return.api';

export const supplierReturnQueryOptions = (supplierReturnId: string) =>
  queryOptions({
    queryKey: ['supplier-returns', 'detail', supplierReturnId],
    // Fast-moving tier (see src/router.tsx): status is synced by other users' IQC/return actions, so always revalidate on mount.
    staleTime: 0,
    queryFn: () => getSupplierReturn({ data: { supplierReturnId } }),
  });
