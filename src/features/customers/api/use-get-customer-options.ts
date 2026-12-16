import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useDebounceValue } from 'usehooks-ts';

import { customerOptionsQueryOptions } from '@/features/customers/api/options';

// Server-searched options for the "Khách hàng" combobox: debounces the typed
// term and reads from the query cache under `customers`' own key — shared
// across products/supplies/orders via this feature's `api` barrel; a customer
// write invalidates it along with the rest of `["customers"]`.
// `getCustomerOptions` (GET /api/customers/options) already degrades to `[]` on
// failure, so no `.catch()` is needed here. Returns the raw `customers` too
// (not just `{value,label}`) — callers that need more than `{id,name}` (e.g.
// the customer's `code`) can read it off here.
export function useGetCustomerOptions() {
  const [q, setQ] = useDebounceValue('', 300);

  const { data, isFetching } = useQuery({
    ...customerOptionsQueryOptions(q),
    placeholderData: keepPreviousData,
    select: (customers) => ({
      customers,
      options: customers.map((customer) => ({
        value: customer.id,
        label: customer.name,
      })),
    }),
  });

  return {
    customers: data?.customers ?? [],
    options: data?.options ?? [],
    isFetching,
    onSearchChange: setQ,
  };
}
