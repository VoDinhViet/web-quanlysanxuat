import { queryOptions } from '@tanstack/react-query';

import { getDepartments } from '@/features/departments/api/server-functions/get-departments.api';

export const departmentOptionsQueryOptions = () =>
  queryOptions({
    queryKey: ['departments', 'options'],
    queryFn: async () => {
      const response = await getDepartments({ data: { limit: 100 } });
      return response.data;
    },
    staleTime: 5 * 60_000,
  });
