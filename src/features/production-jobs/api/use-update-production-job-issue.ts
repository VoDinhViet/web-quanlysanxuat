import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';

import { updateProductionJobIssue } from '@/features/production-jobs/api/server-functions/update-production-job-issue.api';
import type { UpdateProductionJobIssueSchema } from '@/features/production-jobs/schemas/update-production-job-issue.schema';

export function useUpdateProductionJobIssue() {
  const queryClient = useQueryClient();
  const updateIssueFn = useServerFn(updateProductionJobIssue);

  return useMutation({
    mutationFn: (input: UpdateProductionJobIssueSchema) =>
      updateIssueFn({ data: input }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['production-jobs'] });
      toast.success('Đã cập nhật số lượng vật tư');
    },
    onError: (error) => toast.error(error.message),
  });
}
