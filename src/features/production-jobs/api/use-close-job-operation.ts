import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';

import { closeJobOperation } from '@/features/production-jobs/api/server-functions/close-job-operation.api';
import type { CloseJobOperationSchema } from '@/lib/close-job-operation.schema';

import { invalidateJobOperationQueries } from './invalidate-job-operation-queries';

// Closing flips the Job towards QC and changes the order and trace views that read the same
// operation, so every one of those roots is refreshed.
export function useCloseJobOperation() {
  const queryClient = useQueryClient();
  const closeJobOperationFn = useServerFn(closeJobOperation);

  return useMutation({
    mutationFn: (input: CloseJobOperationSchema) =>
      closeJobOperationFn({ data: input }),
    onSuccess: () => invalidateJobOperationQueries(queryClient),
  });
}
