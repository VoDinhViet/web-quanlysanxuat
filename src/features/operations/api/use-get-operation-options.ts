import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useDebounceValue } from 'usehooks-ts';

import { operationOptionsQueryOptions } from '@/features/operations/api/options';
import type { OperationType } from '@/lib/types/operation.type';

export function useGetOperationOptions(type?: OperationType) {
  const [q, setQ] = useDebounceValue('', 300);

  const { data, isFetching } = useQuery({
    ...operationOptionsQueryOptions(q, type),
    select: (operations) => ({
      options: operations.map((operation) => ({
        value: operation.id,
        label: operation.name,
      })),
      typeByOperationId: new Map(
        operations.map((operation) => [operation.id, operation.type]),
      ),
    }),
    placeholderData: keepPreviousData,
  });

  return {
    options: data?.options ?? [],
    typeByOperationId: data?.typeByOperationId,
    isFetching,
    onSearchChange: setQ,
  };
}
