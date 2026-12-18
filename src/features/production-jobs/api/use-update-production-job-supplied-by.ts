import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';

import { updateProductionJobSuppliedBy } from '@/features/production-jobs/api/server-functions/update-production-job-supplied-by.api';
import type { UpdateProductionJobSuppliedBySchema } from '@/features/production-jobs/schemas/update-production-job-supplied-by.schema';

// Change who supplies a Job supply (PENDING only). The backend recomputes the quantity, so refetch
// the BOM tab before the select shows the new value.
export function useUpdateProductionJobSuppliedBy() {
  const queryClient = useQueryClient();
  const updateSuppliedByFn = useServerFn(updateProductionJobSuppliedBy);

  return useMutation({
    mutationFn: (input: UpdateProductionJobSuppliedBySchema) =>
      updateSuppliedByFn({ data: input }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['production-jobs'] });
      toast.success('Đã đổi nguồn vật tư');
    },
    onError: (error) => toast.error(error.message),
  });
}
