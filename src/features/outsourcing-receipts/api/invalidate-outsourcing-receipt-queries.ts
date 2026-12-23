import type { QueryClient } from '@tanstack/react-query';

const outsourcingReceiptQueryRoots = [
  'outsourcing-receipts',
  'outsourcing-orders',
  'production-jobs',
  'production-execution',
  'iqc',
  'reports',
];

export function invalidateOutsourcingReceiptQueries(
  queryClient: QueryClient,
): Promise<unknown> {
  return Promise.all(
    outsourcingReceiptQueryRoots.map((root) =>
      queryClient.invalidateQueries({ queryKey: [root] }),
    ),
  );
}
