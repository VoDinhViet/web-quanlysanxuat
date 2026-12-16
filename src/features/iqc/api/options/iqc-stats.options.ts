import { queryOptions } from '@tanstack/react-query';

import { getIqcStats } from '@/features/iqc/api/server-functions/get-iqc-stats.api';

export const iqcStatsQueryOptions = () =>
  queryOptions({
    queryKey: ['iqc', 'stats'],
    // Fast-moving tier (see src/router.tsx): status is synced by other users' IQC/return actions, so always revalidate on mount.
    staleTime: 0,
    queryFn: () => getIqcStats(),
  });
