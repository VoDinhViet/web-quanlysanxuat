import { queryOptions } from '@tanstack/react-query';

import { getRequisitionLines } from '@/features/inventory-requisitions/api/server-functions/get-requisition-lines.api';

type RequisitionLinesParams = {
  productionJobId?: string;
  productionJobOperationId?: string;
  page: number;
  limit: number;
  q?: string;
  hasRemainingBom?: boolean;
};

export const requisitionLinesQueryOptions = (params: RequisitionLinesParams) =>
  queryOptions({
    queryKey: ['inventory-requisitions', 'lines', params],
    queryFn: () => getRequisitionLines({ data: params }),
  });
