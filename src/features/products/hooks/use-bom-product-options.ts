import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useDebounceValue } from 'usehooks-ts';

import { itemOptionsQueryOptions } from '@/features/products/api/options';

export function useBomProductOptions(productId: string) {
  const [q, setQ] = useDebounceValue('', 300);

  const { data, isFetching } = useQuery({
    ...itemOptionsQueryOptions({ q, type: 'FG' }),
    select: (products) =>
      products
        .filter((product) => product.id !== productId)
        .map((product) => ({
          value: product.id,
          label: `${product.code} · ${product.revision} — ${product.name}`,
        })),
    placeholderData: keepPreviousData,
  });

  return { options: data ?? [], isFetching, onSearchChange: setQ };
}
