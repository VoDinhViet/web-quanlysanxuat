import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useDebounceValue } from 'usehooks-ts';

import { businessPartnerOptionsQueryOptions } from '@/features/business-partners/api/options';

// Server-searched options for the "Khách hàng" combobox: debounces the typed
// term and reads from the query cache under `businessPartners`' own key — shared
// across products/supplies/orders via this feature's `api` barrel; a partner
// write invalidates it along with the rest of `["business-partners"]`.
// `getBusinessPartnerOptions` (GET /api/business-partners/options) already degrades to `[]` on
// failure, so no `.catch()` is needed here. Returns the raw `businessPartners` too
// (not just `{value,label}`) — callers that need more than `{id,name}` (e.g.
// the partner's `code`) can read it off here.
export function useGetBusinessPartnerOptions() {
  const [q, setQ] = useDebounceValue('', 300);

  const { data, isFetching } = useQuery({
    ...businessPartnerOptionsQueryOptions(q),
    placeholderData: keepPreviousData,
    select: (businessPartners) => ({
      businessPartners,
      options: businessPartners.map((partner) => ({
        value: partner.id,
        label: partner.name,
      })),
    }),
  });

  return {
    businessPartners: data?.businessPartners ?? [],
    options: data?.options ?? [],
    isFetching,
    onSearchChange: setQ,
  };
}
