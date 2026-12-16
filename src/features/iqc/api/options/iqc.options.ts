import { queryOptions } from '@tanstack/react-query';

import { getIqc } from '@/features/iqc/api/server-functions/get-iqc.api';

export const iqcQueryOptions = (iqcId: string) =>
  queryOptions({
    queryKey: ['iqc', 'detail', iqcId],
    // Fast-moving tier (see src/router.tsx): status is synced by other users' IQC/return actions, so always revalidate on mount.
    staleTime: 0,
    queryFn: () => getIqc({ data: { iqcId } }),
  });
