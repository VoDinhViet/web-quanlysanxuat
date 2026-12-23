import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';

import { productionProgressQueryOptions } from '@/features/reports/api';
import { productionJobStatusLabels } from '@/lib/types/production-job.type';

const donutColorVars = [
  'var(--color-chart-1)',
  'var(--color-chart-2)',
  'var(--color-chart-3)',
  'var(--color-chart-4)',
  'var(--color-chart-5)',
  'var(--color-chart-6)',
];

export function useProductionProgress() {
  const { startDate, endDate } = useSearch({ from: '/(authed)/manage' });
  const query = useQuery({
    ...productionProgressQueryOptions({ startDate, endDate }),
    placeholderData: keepPreviousData,
  });

  const slices = (query.data?.breakdown ?? []).map((item, index) => ({
    label: productionJobStatusLabels[item.status],
    value: item.count,
    colorVar: donutColorVars[index % donutColorVars.length],
  }));

  return {
    slices,
    total: query.data?.total ?? 0,
    isPending: query.isPending,
    isFetching: query.isFetching,
    isError: query.isError,
  };
}
