import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';

import { createJobOperationReport } from '@/features/production-jobs/api/server-functions/create-job-operation-report.api';
import type { CreateJobOperationReportSchema } from '@/lib/create-job-operation-report.schema';

export function useCreateJobOperationReport() {
  const queryClient = useQueryClient();
  const createReportFn = useServerFn(createJobOperationReport);

  return useMutation({
    mutationFn: (input: CreateJobOperationReportSchema) =>
      createReportFn({ data: input }),
    onSuccess: async () => {
      toast.success('Đã lưu báo cáo hoàn thành.');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['production-execution'] }),
        queryClient.invalidateQueries({ queryKey: ['production-jobs'] }),
      ]);
    },
    onError: (error) => toast.error(error.message),
  });
}
