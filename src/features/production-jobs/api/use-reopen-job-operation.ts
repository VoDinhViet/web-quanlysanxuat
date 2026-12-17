import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';

import { reopenJobOperation } from '@/features/production-jobs/api/server-functions/reopen-job-operation.api';
import type { ReopenJobOperationSchema } from '@/lib/close-job-operation.schema';

import { invalidateJobOperationQueries } from './invalidate-job-operation-queries';

export function useReopenJobOperation() {
  const queryClient = useQueryClient();
  const reopenJobOperationFn = useServerFn(reopenJobOperation);

  return useMutation({
    mutationFn: (input: ReopenJobOperationSchema) =>
      reopenJobOperationFn({ data: input }),
    onSuccess: () => invalidateJobOperationQueries(queryClient),
    onError: (error) => toast.error(error.message),
  });
}
