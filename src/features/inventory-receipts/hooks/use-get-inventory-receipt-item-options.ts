import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useDebounceValue } from 'usehooks-ts';

import { itemOptionsQueryOptions } from '@/features/products/api';

export function useGetInventoryReceiptItemOptions(type: 'SUPPLY' | 'FG') {
  const [q, setQ] = useDebounceValue('', 300);
  const { data: items = [], isFetching } = useQuery({
    ...itemOptionsQueryOptions({ q, type }),
    placeholderData: keepPreviousData,
  });

  const options = items.map((item) => ({
    value: item.id,
    label: `${item.code} — ${item.name}`,
  }));

  return { items, options, isFetching, onSearchChange: setQ };
}
