import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useDebounceValue } from 'usehooks-ts';

import { productionJobOptionsQueryOptions } from '@/features/production-jobs/api/options';
import type { ProductionJobStatus as ProductionJobStatusType } from '@/lib/types/production-job.type';
import { ProductionJobStatus } from '@/lib/types/production-job.type';

export function useGetProductionJobOptions(
  status: ProductionJobStatusType | null = ProductionJobStatus.IN_PROGRESS,
) {
  const [q, setQ] = useDebounceValue('', 300);

  const { data: options = [], isFetching } = useQuery({
    ...productionJobOptionsQueryOptions(q, status ?? undefined),
    select: (jobs) => jobs.map((job) => ({ value: job.id, label: job.code })),
    placeholderData: keepPreviousData,
  });

  return { options, isFetching, onSearchChange: setQ };
}
