import type { QueryClient } from '@tanstack/react-query';

const jobOperationQueryRoots = [
  'production-execution',
  'production-jobs',
  'production-orders',
  'orders',
  'traces',
];

export function invalidateJobOperationQueries(
  queryClient: QueryClient,
): Promise<unknown> {
  return Promise.all(
    jobOperationQueryRoots.map((root) =>
      queryClient.invalidateQueries({ queryKey: [root] }),
    ),
  );
}
