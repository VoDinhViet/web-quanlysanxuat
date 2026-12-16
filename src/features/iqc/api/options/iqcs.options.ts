import { queryOptions } from '@tanstack/react-query';

import { getIqcs } from '@/features/iqc/api/server-functions/get-iqcs.api';
import type { IqcSearchSchema } from '@/features/iqc/schemas/iqc-search.schema';

export const iqcsQueryOptions = (search: IqcSearchSchema) =>
  queryOptions({
    queryKey: ['iqc', 'list', search],
    // Fast-moving tier (see src/router.tsx): status is synced by other users' IQC/return actions, so always revalidate on mount.
    staleTime: 0,
    queryFn: () => getIqcs({ data: search }),
  });
